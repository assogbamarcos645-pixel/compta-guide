<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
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

        $user = $request->user();
        $plan = self::PLANS[$data['plan_code']];
        $ref = 'CG-'.strtoupper(Str::random(12));

        $meta = ['plan_name' => $plan['name']];
        $checkoutUrl = null;
        $providerNotice = null;

        if ($data['provider'] === 'fedapay') {
            $feda = $this->createFedaPayCheckout($user, $plan, $ref);
            $checkoutUrl = $feda['checkout_url'];
            $providerNotice = $feda['notice'];
            if (! empty($feda['provider_tx_id'])) {
                $meta['provider_tx_id'] = (string) $feda['provider_tx_id'];
            }
            if ($checkoutUrl) {
                $meta['checkout_url'] = $checkoutUrl;
            }
            if ($providerNotice) {
                $meta['provider_notice'] = $providerNotice;
            }
        }

        $payment = Payment::create([
            'user_id' => $user->id,
            'provider' => $data['provider'],
            'transaction_ref' => $ref,
            'plan_code' => $plan['code'],
            'amount_xof' => $plan['amount_xof'],
            'duration_days' => $plan['duration_days'],
            'status' => Payment::STATUS_PENDING,
            'metadata' => $meta,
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
                'checkout_url' => $checkoutUrl,
                'provider_notice' => $providerNotice,
            ],
        ], 201);
    }

    /**
     * Crée une transaction FedaPay REST v1 et génère l'URL de paiement Mobile Money.
     *
     * @return array{checkout_url: ?string, provider_tx_id: ?string, notice: ?string}
     */
    private function createFedaPayCheckout($user, array $plan, string $ref): array
    {
        $secretKey = trim((string) env('FEDAPAY_SECRET_KEY', ''));
        if ($secretKey === '') {
            return ['checkout_url' => null, 'provider_tx_id' => null, 'notice' => null];
        }

        $envMode = strtolower(trim((string) env('FEDAPAY_ENV', 'live')));
        $baseUrl = $envMode === 'sandbox'
            ? 'https://sandbox-api.fedapay.com/v1'
            : 'https://api.fedapay.com/v1';

        $nameParts = preg_split('/\s+/', trim((string) ($user->name ?: 'Etudiant')), 2) ?: ['Etudiant'];
        $firstname = $nameParts[0] !== '' ? $nameParts[0] : 'Etudiant';
        $lastname = ($nameParts[1] ?? '') !== '' ? $nameParts[1] : 'ComptaGuide';

        try {
            $txRes = Http::withToken($secretKey)
                ->acceptJson()
                ->timeout(10)
                ->post("{$baseUrl}/transactions", [
                    'description' => "Compta Guide - {$plan['name']} ({$ref})",
                    'amount' => (int) $plan['amount_xof'],
                    'currency' => ['iso' => 'XOF'],
                    'callback_url' => 'https://compta-guide.vercel.app/#/dashboard',
                    'custom_metadata' => ['transaction_ref' => $ref, 'plan_code' => $plan['code']],
                    'customer' => [
                        'firstname' => $firstname,
                        'lastname' => $lastname,
                        'email' => (string) $user->email,
                    ],
                ]);

            if (! $txRes->successful()) {
                $errMsg = $txRes->json('message') ?? "FedaPay HTTP {$txRes->status()}";

                return [
                    'checkout_url' => null,
                    'provider_tx_id' => null,
                    'notice' => "Passerelle FedaPay en attente de validation : {$errMsg}",
                ];
            }

            $txJson = $txRes->json();
            $txId = $txJson['v1/transaction']['id'] ?? $txJson['id'] ?? null;
            if (! $txId) {
                return ['checkout_url' => null, 'provider_tx_id' => null, 'notice' => 'Identifiant transaction FedaPay absent.'];
            }

            $tokRes = Http::withToken($secretKey)
                ->acceptJson()
                ->timeout(10)
                ->post("{$baseUrl}/transactions/{$txId}/token", []);

            if (! $tokRes->successful()) {
                return [
                    'checkout_url' => null,
                    'provider_tx_id' => (string) $txId,
                    'notice' => 'Transaction créée mais lien de paiement FedaPay indisponible.',
                ];
            }

            return [
                'checkout_url' => $tokRes->json('url'),
                'provider_tx_id' => (string) $txId,
                'notice' => null,
            ];
        } catch (\Throwable) {
            return [
                'checkout_url' => null,
                'provider_tx_id' => null,
                'notice' => 'Passerelle FedaPay temporairement injoignable.',
            ];
        }
    }

    /**
     * Webhook sécurisé FedaPay / KKiaPay vérifié par signature HMAC-SHA256.
     * Supporte à la fois l'en-tête officiel X-FEDAPAY-SIGNATURE (t=...,s=...)
     * et l'en-tête standard X-Webhook-Signature (HMAC-SHA256 hex).
     */
    public function webhook(Request $request, string $provider): JsonResponse
    {
        if (! in_array($provider, Payment::PROVIDERS, true)) {
            abort(404);
        }

        $secret = $provider === 'fedapay'
            ? (string) env('FEDAPAY_WEBHOOK_SECRET', '')
            : (string) env('KKIAPAY_WEBHOOK_SECRET', '');

        $rawBody = $request->getContent();
        if (! $this->verifyWebhookSignature($request, $provider, $rawBody, $secret)) {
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

        // Normalisation du payload officiel FedaPay (entity.*) ou format direct
        $payload = $request->all();
        $entity = is_array($payload['entity'] ?? null) ? $payload['entity'] : null;

        $txRef = $payload['transaction_ref']
            ?? ($entity['custom_metadata']['transaction_ref'] ?? null);
        $providerTxId = $payload['provider_tx_id']
            ?? (isset($entity['id']) ? (string) $entity['id'] : null);
        $rawStatus = (string) ($payload['status'] ?? ($entity['status'] ?? ''));

        $normalizedStatus = match (strtolower($rawStatus)) {
            'approved', 'completed', 'success' => Payment::STATUS_APPROVED,
            'declined', 'canceled', 'cancelled', 'failed' => Payment::STATUS_FAILED,
            'refunded' => Payment::STATUS_REFUNDED,
            default => $rawStatus,
        };

        $data = validator([
            'transaction_ref' => $txRef,
            'status' => $normalizedStatus,
            'provider_tx_id' => $providerTxId,
        ], [
            'transaction_ref' => ['required', 'string', 'max:120'],
            'status' => ['required', 'string', Rule::in([
                Payment::STATUS_APPROVED,
                Payment::STATUS_FAILED,
                Payment::STATUS_REFUNDED,
            ])],
            'provider_tx_id' => ['nullable', 'string', 'max:120'],
        ])->validate();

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

    private function verifyWebhookSignature(Request $request, string $provider, string $rawBody, string $secret): bool
    {
        if ($secret === '') {
            return false;
        }

        // 1. Format officiel FedaPay : X-FEDAPAY-SIGNATURE: t=1700000000,s=<hmac_sha256(t.payload)>
        if ($provider === 'fedapay') {
            $fedaHeader = (string) $request->header('X-FEDAPAY-SIGNATURE', '');
            if ($fedaHeader !== '') {
                $parts = [];
                foreach (explode(',', $fedaHeader) as $item) {
                    $kv = explode('=', trim($item), 2);
                    if (count($kv) === 2) {
                        $parts[$kv[0]] = $kv[1];
                    }
                }
                $timestamp = $parts['t'] ?? '';
                $sig = $parts['s'] ?? ($parts['v1'] ?? '');
                if ($timestamp !== '' && $sig !== '') {
                    $expected = hash_hmac('sha256', "{$timestamp}.{$rawBody}", $secret);

                    return hash_equals($expected, $sig);
                }
            }
        }

        // 2. Format HMAC-SHA256 direct : X-Webhook-Signature: <hmac_sha256(payload)>
        $providedSig = (string) $request->header('X-Webhook-Signature', '');
        if ($providedSig === '') {
            return false;
        }

        return hash_equals(hash_hmac('sha256', $rawBody, $secret), $providedSig);
    }
}
