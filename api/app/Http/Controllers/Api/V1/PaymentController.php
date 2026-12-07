<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    /**
     * Offres disponibles (en F CFA — Mobile Money MTN MoMo / Moov Money via FedaPay ou KKiaPay).
     */
    public const PLANS = [
        'exam_pass_30d' => [
            'code' => 'exam_pass_30d',
            'name' => 'Pass Révision Examen (30 jours)',
            'amount_xof' => 1500,
            'duration_days' => 30,
            'features' => [
                'Corrigés détaillés de toutes les annales PDF',
                'Examens blancs illimités et suivi cloud',
                'Accès prioritaire aux nouveaux sujets L1/L2/L3',
            ],
        ],
        'semester_pass_120d' => [
            'code' => 'semester_pass_120d',
            'name' => 'Pass Semestre Complet (4 mois)',
            'amount_xof' => 4000,
            'duration_days' => 120,
            'features' => [
                'Tous les avantages du Pass Examen pendant 4 mois',
                'Fiches de synthèse et annales UAC / ENEAM / FASEG',
                'Support prioritaire révisions',
            ],
        ],
    ];

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function plans(): JsonResponse
    {
        return response()->json([
            'data' => array_values(self::PLANS),
        ])->header('Cache-Control', 'public, max-age=300');
    }

    public function myPayments(Request $request): JsonResponse
    {
        $user = $request->user();
        $payments = Payment::query()
            ->where('user_id', $user->id)
            ->latest('created_at')
            ->limit(25)
            ->get();

        return response()->json([
            'data' => [
                'plan' => $user->plan,
                'premium_until' => $user->premium_until?->toIso8601String(),
                'payments' => $payments,
            ],
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'plan_code' => ['required', 'string', Rule::in(array_keys(self::PLANS))],
            'provider' => ['required', 'string', Rule::in(Payment::PROVIDERS)],
        ]);

        $plan = self::PLANS[$data['plan_code']];
        $ref = 'CG-'.strtoupper(Str::random(12));

        $payment = Payment::create([
            'user_id' => $request->user()->id,
            'provider' => $data['provider'],
            'transaction_ref' => $ref,
            'plan_code' => $plan['code'],
            'amount_xof' => $plan['amount_xof'],
            'duration_days' => $plan['duration_days'],
            'status' => Payment::STATUS_PENDING,
            'metadata' => ['plan_name' => $plan['name']],
        ]);

        return response()->json([
            'data' => [
                'payment_id' => $payment->id,
                'transaction_ref' => $payment->transaction_ref,
                'provider' => $payment->provider,
                'plan_code' => $payment->plan_code,
                'amount_xof' => $payment->amount_xof,
                'currency' => 'XOF',
                'status' => $payment->status,
            ],
        ], 201);
    }

    /**
     * Webhook sécurisé FedaPay / KKiaPay vérifié par signature HMAC-SHA256.
     */
    public function webhook(Request $request, string $provider): JsonResponse
    {
        if (! in_array($provider, Payment::PROVIDERS, true)) {
            abort(404);
        }

        $secret = $provider === 'fedapay'
            ? (string) env('FEDAPAY_WEBHOOK_SECRET', '')
            : (string) env('KKIAPAY_WEBHOOK_SECRET', '');

        $providedSig = (string) $request->header('X-Webhook-Signature', '');
        $rawBody = $request->getContent();
        $expectedSig = $secret !== '' ? hash_hmac('sha256', $rawBody, $secret) : '';

        if ($secret === '' || $providedSig === '' || ! hash_equals($expectedSig, $providedSig)) {
            $this->activityLogger->log(
                null,
                'payment.webhook_rejected',
                null,
                "Signature webhook invalide ({$provider})",
                ['provider' => $provider],
                $request,
                'failure',
            );

            return response()->json([
                'error' => [
                    'code' => 'INVALID_WEBHOOK_SIGNATURE',
                    'message' => 'Signature webhook invalide ou non configurée.',
                ],
            ], 401);
        }

        $data = $request->validate([
            'transaction_ref' => ['required', 'string', 'max:120'],
            'status' => ['required', 'string', Rule::in([
                Payment::STATUS_APPROVED,
                Payment::STATUS_FAILED,
                Payment::STATUS_REFUNDED,
            ])],
            'provider_tx_id' => ['nullable', 'string', 'max:120'],
        ]);

        $payment = Payment::query()
            ->where('provider', $provider)
            ->where('transaction_ref', $data['transaction_ref'])
            ->first();

        if (! $payment) {
            return response()->json([
                'error' => [
                    'code' => 'NOT_FOUND',
                    'message' => 'Transaction introuvable.',
                ],
            ], 404);
        }

        // Idempotence : un paiement déjà approuvé ne prolonge pas deux fois
        if ($payment->status === Payment::STATUS_APPROVED && $data['status'] === Payment::STATUS_APPROVED) {
            return response()->json(['data' => ['status' => 'already_processed']]);
        }

        DB::transaction(function () use ($payment, $data, $request): void {
            $payment->status = $data['status'];
            if ($data['status'] === Payment::STATUS_APPROVED) {
                $payment->paid_at = now();
            }
            $meta = is_array($payment->metadata) ? $payment->metadata : [];
            if (! empty($data['provider_tx_id'])) {
                $meta['provider_tx_id'] = $data['provider_tx_id'];
            }
            $payment->metadata = $meta;
            $payment->save();

            if ($data['status'] === Payment::STATUS_APPROVED && $payment->user) {
                $user = $payment->user;
                $baseDate = ($user->premium_until && $user->premium_until->isFuture())
                    ? $user->premium_until
                    : now();
                $user->plan = 'premium';
                $user->premium_until = $baseDate->copy()->addDays($payment->duration_days);
                $user->save();

                $this->activityLogger->log(
                    $user,
                    'payment.approved',
                    $payment,
                    "Pass {$payment->plan_code} activé ({$payment->amount_xof} F CFA via {$payment->provider})",
                    ['amount_xof' => $payment->amount_xof, 'premium_until' => $user->premium_until->toIso8601String()],
                    $request,
                    'success',
                );
            }
        });

        return response()->json([
            'data' => [
                'transaction_ref' => $payment->transaction_ref,
                'status' => $payment->status,
            ],
        ]);
    }
}
