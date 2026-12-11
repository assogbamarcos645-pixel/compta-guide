<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\User;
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
            'type' => 'subscription',
            'amount_xof' => 1000,
            'duration_days' => 30,
            'features' => [
                'Sujets et corrigés officiels PDF en illimité (au lieu de 100 F/épreuve)',
                'Accès complet aux annales corrigées FASEG, ENEAM, UAC et BTS',
                'Synchronisation cloud téléphone + PC et suivi de progression',
                'Activation instantanée MTN MoMo & Moov Money (sans attente)',
            ],
        ],
        'semester_pass_120d' => [
            'code' => 'semester_pass_120d',
            'name' => 'Pass Semestre Complet (4 mois)',
            'type' => 'subscription',
            'amount_xof' => 3000,
            'duration_days' => 120,
            'features' => [
                '4 mois complets de sujets et corrigés PDF illimités (L1, L2 et L3)',
                'Économisez 1 000 F CFA par rapport au tarif mensuel (soit 750 F/mois)',
                'Accès prioritaire aux nouvelles annales et fiches de synthèse SYSCOHADA',
                'Activation 100 % automatique par MTN MoMo & Moov Money',
            ],
        ],
        'pdf_sujet' => [
            'code' => 'pdf_sujet',
            'name' => 'Épreuve PDF — Sujet seul',
            'type' => 'one_time',
            'amount_xof' => 50,
            'duration_days' => 0,
            'features' => [
                'Génération d\'un sujet d\'épreuve d\'examen au format PDF A4',
            ],
        ],
        'pdf_corrige' => [
            'code' => 'pdf_corrige',
            'name' => 'Épreuve PDF — Corrigé seul',
            'type' => 'one_time',
            'amount_xof' => 50,
            'duration_days' => 0,
            'features' => [
                'Génération du corrigé officiel et barème au format PDF A4',
            ],
        ],
        'pdf_complet' => [
            'code' => 'pdf_complet',
            'name' => 'Épreuve PDF — Sujet + Corrigé',
            'type' => 'one_time',
            'amount_xof' => 100,
            'duration_days' => 0,
            'features' => [
                'Génération simultanée du sujet PDF et de son corrigé officiel',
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

    /**
     * Liste administrateur des paiements + indicateurs de revenus (permission: users.manage).
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $perPage = min(50, max(1, (int) $request->query('per_page', 15)));
        $status = trim((string) $request->query('status', ''));
        $provider = trim((string) $request->query('provider', ''));
        $q = trim((string) $request->query('q', ''));

        $query = Payment::query()
            ->with('user:id,name,email,plan,premium_until')
            ->latest('created_at');

        if ($status !== '' && in_array($status, [
            Payment::STATUS_PENDING,
            Payment::STATUS_APPROVED,
            Payment::STATUS_FAILED,
            Payment::STATUS_REFUNDED,
        ], true)) {
            $query->where('status', $status);
        }

        if ($provider !== '' && in_array($provider, Payment::PROVIDERS, true)) {
            $query->where('provider', $provider);
        }

        if ($q !== '') {
            $like = '%'.strtolower($q).'%';
            $query->where(function ($sub) use ($like): void {
                $sub->whereRaw('LOWER(transaction_ref) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(plan_code) LIKE ?', [$like])
                    ->orWhereHas('user', static function ($u) use ($like): void {
                        $u->whereRaw('LOWER(name) LIKE ?', [$like])
                            ->orWhereRaw('LOWER(email) LIKE ?', [$like]);
                    });
            });
        }

        $paginator = $query->paginate($perPage);

        $totalRevenue = (int) Payment::query()->where('status', Payment::STATUS_APPROVED)->sum('amount_xof');
        $monthRevenue = (int) Payment::query()
            ->where('status', Payment::STATUS_APPROVED)
            ->where('paid_at', '>=', now()->subDays(30))
            ->sum('amount_xof');
        $approvedCount = Payment::query()->where('status', Payment::STATUS_APPROVED)->count();
        $pendingCount = Payment::query()->where('status', Payment::STATUS_PENDING)->count();
        $activePremium = User::query()
            ->where('plan', 'premium')
            ->where('premium_until', '>', now())
            ->count();

        return response()->json([
            'data' => $paginator->items(),
            'stats' => [
                'total_revenue_xof' => $totalRevenue,
                'month_revenue_xof' => $monthRevenue,
                'approved_count' => $approvedCount,
                'pending_count' => $pendingCount,
                'active_premium_users' => $activePremium,
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    /**
     * Validation manuelle par un administrateur d'un paiement en attente (activation du Pass).
     */
    public function adminApprove(Request $request, Payment $payment): JsonResponse
    {
        if ($payment->status === Payment::STATUS_APPROVED) {
            return response()->json([
                'data' => $payment->load('user:id,name,email,plan,premium_until'),
                'message' => 'Paiement déjà validé.',
            ]);
        }

        DB::transaction(function () use ($payment, $request): void {
            $payment->status = Payment::STATUS_APPROVED;
            $payment->paid_at = now();
            $meta = is_array($payment->metadata) ? $payment->metadata : [];
            $meta['approved_manually_by'] = $request->user()->email;
            $payment->metadata = $meta;
            $payment->save();

            if ($payment->user && $payment->duration_days > 0) {
                $user = $payment->user;
                $baseDate = ($user->premium_until && $user->premium_until->isFuture())
                    ? $user->premium_until
                    : now();
                $user->plan = 'premium';
                $user->premium_until = $baseDate->copy()->addDays($payment->duration_days);
                $user->save();
            }

            $this->activityLogger->log(
                $request->user(),
                'payment.approved_manual',
                $payment,
                "Validation manuelle du paiement {$payment->transaction_ref} ({$payment->amount_xof} F CFA)",
                ['amount_xof' => $payment->amount_xof, 'plan_code' => $payment->plan_code],
                $request,
                'success',
            );
        });

        return response()->json([
            'data' => $payment->fresh()->load('user:id,name,email,plan,premium_until'),
            'message' => 'Paiement validé et Pass Examen activé.',
        ]);
    }

    /**
     * Supprimer une transaction (ex. paiement de test) — réservé aux admins autorisés.
     */
    public function adminDestroy(Request $request, Payment $payment): JsonResponse
    {
        $ref = $payment->transaction_ref;
        $amount = $payment->amount_xof;
        $payment->delete();

        $this->activityLogger->log(
            $request->user(),
            'payment.deleted',
            null,
            "Suppression du paiement {$ref} ({$amount} F CFA)",
            ['transaction_ref' => $ref, 'amount_xof' => $amount],
            $request,
            'success',
        );

        return response()->json([
            'data' => ['deleted' => true, 'transaction_ref' => $ref],
            'message' => 'Transaction supprimée.',
        ]);
    }

    /**
     * Purger l'historique des paiements de test pour remettre les compteurs de revenus à 0.
     */
    public function adminPurge(Request $request): JsonResponse
    {
        $count = Payment::query()->count();
        Payment::query()->delete();

        $this->activityLogger->log(
            $request->user(),
            'payment.purged',
            null,
            "Réinitialisation des compteurs de revenus ({$count} transaction(s) supprimée(s))",
            ['deleted_count' => $count],
            $request,
            'success',
        );

        return response()->json([
            'data' => ['deleted_count' => $count],
            'message' => "Compteurs de revenus réinitialisés à 0 F CFA ({$count} transaction(s) supprimée(s)).",
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'plan_code' => ['required', 'string', Rule::in(array_keys(self::PLANS))],
            'provider' => ['required', 'string', Rule::in(Payment::PROVIDERS)],
            'phone' => ['nullable', 'string', 'max:24'],
            'network' => ['nullable', 'string', Rule::in(['mtn_bj', 'moov_bj'])],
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
        } elseif ($data['provider'] === 'saspay') {
            $sas = $this->createSasPayCheckout($user, $plan, $ref, $data['phone'] ?? null, $data['network'] ?? 'mtn_bj');
            $checkoutUrl = $sas['checkout_url'];
            $providerNotice = $sas['notice'];
            if (! empty($sas['provider_tx_id'])) {
                $meta['provider_tx_id'] = (string) $sas['provider_tx_id'];
            }
            if (! empty($data['phone'])) {
                $meta['phone'] = $data['phone'];
                $meta['network'] = $data['network'] ?? 'mtn_bj';
            }
            if ($checkoutUrl) {
                $meta['checkout_url'] = $checkoutUrl;
            }
            if ($providerNotice) {
                $meta['provider_notice'] = $providerNotice;
            }
        } elseif ($data['provider'] === 'sebpay') {
            $seb = $this->createSebPayCheckout($user, $plan, $ref);
            $checkoutUrl = $seb['checkout_url'];
            $providerNotice = $seb['notice'];
            if (! empty($seb['provider_tx_id'])) {
                $meta['provider_tx_id'] = (string) $seb['provider_tx_id'];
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
     * Vérification automatique en temps réel auprès de FedaPay ou SasPay (sans attente admin).
     */
    public function verify(Request $request, Payment $payment): JsonResponse
    {
        $user = $request->user();
        if ($payment->user_id !== $user->id) {
            return response()->json([
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Accès refusé à cette transaction.'],
            ], 403);
        }

        if ($payment->status === Payment::STATUS_APPROVED) {
            return response()->json([
                'data' => [
                    'payment_id' => $payment->id,
                    'transaction_ref' => $payment->transaction_ref,
                    'status' => $payment->status,
                    'approved' => true,
                    'plan' => $user->plan,
                    'premium_until' => $user->premium_until?->toIso8601String(),
                ],
            ]);
        }

        $remoteStatus = $this->fetchRemoteProviderStatus($payment);

        if ($remoteStatus === Payment::STATUS_APPROVED) {
            $this->finalizeApprovedPayment($payment, $request, 'payment.approved_auto_verify');
            $payment->refresh();
            $user->refresh();
        } elseif ($remoteStatus === Payment::STATUS_FAILED) {
            $payment->status = Payment::STATUS_FAILED;
            $payment->save();
        }

        return response()->json([
            'data' => [
                'payment_id' => $payment->id,
                'transaction_ref' => $payment->transaction_ref,
                'status' => $payment->status,
                'approved' => $payment->status === Payment::STATUS_APPROVED,
                'plan' => $user->plan,
                'premium_until' => $user->premium_until?->toIso8601String(),
            ],
        ]);
    }

    /**
     * Marque un paiement unitaire PDF (50 F / 100 F) comme consommé côté serveur (anti-réutilisation).
     */
    public function consume(Request $request, Payment $payment): JsonResponse
    {
        $user = $request->user();
        if ($payment->user_id !== $user->id) {
            return response()->json([
                'error' => ['code' => 'FORBIDDEN', 'message' => 'Accès refusé à cette transaction.'],
            ], 403);
        }

        if ($payment->status !== Payment::STATUS_APPROVED || $payment->duration_days > 0) {
            return response()->json([
                'error' => ['code' => 'INVALID_PAYMENT_STATE', 'message' => 'Ce paiement ne peut pas être consommé comme un PDF unitaire.'],
            ], 422);
        }

        $alreadyConsumed = false;
        DB::transaction(function () use ($payment, &$alreadyConsumed): void {
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->first();
            $meta = is_array($locked->metadata) ? $locked->metadata : [];
            if (! empty($meta['consumed_at'])) {
                $alreadyConsumed = true;

                return;
            }
            $meta['consumed_at'] = now()->toIso8601String();
            $locked->metadata = $meta;
            $locked->save();
        });

        if ($alreadyConsumed) {
            return response()->json([
                'error' => ['code' => 'ALREADY_CONSUMED', 'message' => 'Ce paiement PDF a déjà été utilisé.'],
            ], 409);
        }

        return response()->json([
            'data' => [
                'payment_id' => $payment->id,
                'consumed' => true,
            ],
        ]);
    }

    private function fetchRemoteProviderStatus(Payment $payment): ?string
    {
        $meta = is_array($payment->metadata) ? $payment->metadata : [];
        $providerTxId = (string) ($meta['provider_tx_id'] ?? '');

        if ($payment->provider === 'fedapay') {
            $secretKey = trim((string) env('FEDAPAY_SECRET_KEY', ''));
            if ($secretKey === '' || $providerTxId === '') {
                return null;
            }
            $baseUrl = strtolower(trim((string) env('FEDAPAY_ENV', 'live'))) === 'sandbox'
                ? 'https://sandbox-api.fedapay.com/v1'
                : 'https://api.fedapay.com/v1';

            try {
                $res = Http::withToken($secretKey)->acceptJson()->timeout(8)->get("{$baseUrl}/transactions/{$providerTxId}");
                if (! $res->successful()) {
                    return null;
                }
                $json = $res->json();
                $raw = strtolower((string) ($json['v1/transaction']['status'] ?? $json['status'] ?? ''));

                return match ($raw) {
                    'approved', 'completed', 'transferred' => Payment::STATUS_APPROVED,
                    'declined', 'canceled', 'cancelled', 'failed' => Payment::STATUS_FAILED,
                    default => Payment::STATUS_PENDING,
                };
            } catch (\Throwable) {
                return null;
            }
        }

        if ($payment->provider === 'saspay') {
            $secretKey = trim((string) env('SASPAY_SECRET_KEY', ''));
            if ($secretKey === '' || $providerTxId === '') {
                return null;
            }
            $baseUrl = strtolower(trim((string) env('SASPAY_ENV', 'live'))) === 'sandbox'
                ? 'https://sandbox-api.saspay.me/api/v1'
                : 'https://api.saspay.me/api/v1';

            try {
                $res = Http::withToken($secretKey)->acceptJson()->timeout(8)->get("{$baseUrl}/payments/{$providerTxId}/verify/");
                if (! $res->successful()) {
                    return null;
                }
                $json = $res->json();
                $data = is_array($json['data'] ?? null) ? $json['data'] : $json;
                $raw = strtolower((string) ($data['status'] ?? ''));

                return match ($raw) {
                    'success', 'approved', 'completed' => Payment::STATUS_APPROVED,
                    'failed', 'declined', 'canceled', 'cancelled' => Payment::STATUS_FAILED,
                    default => Payment::STATUS_PENDING,
                };
            } catch (\Throwable) {
                return null;
            }
        }

        if ($payment->provider === 'sebpay') {
            $publicKey = trim((string) env('SEBPAY_PUBLIC_KEY', ''));
            $secretKey = trim((string) env('SEBPAY_SECRET_KEY', ''));
            if ($publicKey === '' || $secretKey === '') {
                return null;
            }
            $lookupId = $providerTxId !== '' ? $providerTxId : $payment->transaction_ref;
            $baseUrl = $this->resolveSebPayBaseUrl($publicKey);

            try {
                $res = Http::withHeaders([
                    'X-Public-Key' => $publicKey,
                    'X-Secret-Key' => $secretKey,
                ])->acceptJson()->timeout(8)->get("{$baseUrl}/checkout/sessions/{$lookupId}");
                if (! $res->successful()) {
                    return null;
                }
                $json = $res->json();
                $data = is_array($json['data'] ?? null) ? $json['data'] : $json;

                // Spécification officielle SebPay V2 : seul transaction_status === 'approved' signifie payé
                if (array_key_exists('transaction_status', $data) && $data['transaction_status'] !== null) {
                    $txStatus = strtolower((string) $data['transaction_status']);

                    return match ($txStatus) {
                        'approved' => Payment::STATUS_APPROVED,
                        'rejected', 'failed', 'declined', 'canceled', 'cancelled' => Payment::STATUS_FAILED,
                        default => Payment::STATUS_PENDING,
                    };
                }

                $raw = strtolower((string) ($data['payment_status'] ?? $data['status'] ?? ''));

                return match ($raw) {
                    'succeeded', 'success', 'approved', 'paid' => Payment::STATUS_APPROVED,
                    'rejected', 'failed', 'declined', 'canceled', 'cancelled', 'expired' => Payment::STATUS_FAILED,
                    default => Payment::STATUS_PENDING,
                };
            } catch (\Throwable) {
                return null;
            }
        }

        return null;
    }

    private function finalizeApprovedPayment(Payment $payment, Request $request, string $action): void
    {
        DB::transaction(function () use ($payment, $request, $action): void {
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->first();
            if (! $locked || $locked->status === Payment::STATUS_APPROVED) {
                return;
            }

            $locked->status = Payment::STATUS_APPROVED;
            $locked->paid_at = now();
            $locked->save();

            if ($locked->user) {
                $user = $locked->user;
                if ($locked->duration_days > 0) {
                    $baseDate = ($user->premium_until && $user->premium_until->isFuture())
                        ? $user->premium_until
                        : now();
                    $user->plan = 'premium';
                    $user->premium_until = $baseDate->copy()->addDays($locked->duration_days);
                    $user->save();
                }

                $this->activityLogger->log(
                    $user,
                    $action,
                    $locked,
                    "Validation automatique {$locked->plan_code} ({$locked->amount_xof} F CFA via {$locked->provider})",
                    ['amount_xof' => $locked->amount_xof, 'premium_until' => $user->premium_until?->toIso8601String()],
                    $request,
                    'success',
                );
            }
        });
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
     * Crée une session Checkout hébergée ou un paiement Softpay SasPay (Bénin MTN MoMo / Moov Money — XOF).
     *
     * @return array{checkout_url: ?string, provider_tx_id: ?string, notice: ?string}
     */
    private function createSasPayCheckout($user, array $plan, string $ref, ?string $phone, string $network): array
    {
        $secretKey = trim((string) env('SASPAY_SECRET_KEY', ''));
        if ($secretKey === '') {
            return ['checkout_url' => null, 'provider_tx_id' => null, 'notice' => 'Passerelle SasPay prête : ajoutez SASPAY_SECRET_KEY dans Railway pour activer l\'encaissement direct.'];
        }

        $envMode = strtolower(trim((string) env('SASPAY_ENV', 'live')));
        $baseUrl = $envMode === 'sandbox'
            ? 'https://sandbox-api.saspay.me/api/v1'
            : 'https://api.saspay.me/api/v1';

        $amountDecimal = number_format((int) $plan['amount_xof'], 2, '.', '');
        $cleanPhone = $phone ? trim($phone) : '';

        try {
            if ($cleanPhone !== '') {
                // Mode Softpay direct USSD
                $res = Http::withToken($secretKey)
                    ->withHeaders(['Idempotency-Key' => (string) Str::uuid()])
                    ->acceptJson()
                    ->timeout(10)
                    ->post("{$baseUrl}/payments/softpay/", [
                        'amount' => $amountDecimal,
                        'currency' => 'XOF',
                        'country' => 'BJ',
                        'network' => $network,
                        'phone' => $cleanPhone,
                        'reference' => $ref,
                        'description' => "Compta Guide - {$plan['name']}",
                        'metadata' => ['transaction_ref' => $ref, 'plan_code' => $plan['code']],
                    ]);
            } else {
                // Mode Checkout hébergé officiel SasPay
                $res = Http::withToken($secretKey)
                    ->withHeaders(['Idempotency-Key' => (string) Str::uuid()])
                    ->acceptJson()
                    ->timeout(10)
                    ->post("{$baseUrl}/checkout-sessions/", [
                        'amount' => $amountDecimal,
                        'currency' => 'XOF',
                        'country' => 'BJ',
                        'customer_email' => (string) $user->email,
                        'customer_name' => (string) ($user->name ?: 'Etudiant Compta Guide'),
                        'description' => "Compta Guide - {$plan['name']} ({$ref})",
                        'return_url' => 'https://compta-guide.vercel.app/#/dashboard',
                        'metadata' => ['transaction_ref' => $ref, 'plan_code' => $plan['code']],
                    ]);
            }

            if (! $res->successful()) {
                $errMsg = $res->json('message') ?? $res->json('detail') ?? "SasPay HTTP {$res->status()}";

                return [
                    'checkout_url' => null,
                    'provider_tx_id' => null,
                    'notice' => "Passerelle SasPay : {$errMsg}",
                ];
            }

            $json = $res->json();
            $data = is_array($json['data'] ?? null) ? $json['data'] : $json;

            return [
                'checkout_url' => $data['checkout_url'] ?? $data['payment_url'] ?? $data['url'] ?? null,
                'provider_tx_id' => isset($data['payment_id'])
                    ? (string) $data['payment_id']
                    : (isset($data['id']) ? (string) $data['id'] : null),
                'notice' => empty($data['checkout_url']) && $cleanPhone !== ''
                    ? 'Validez la demande Mobile Money (USSD / PIN) sur votre téléphone.'
                    : null,
            ];
        } catch (\Throwable) {
            return [
                'checkout_url' => null,
                'provider_tx_id' => null,
                'notice' => 'Passerelle SasPay temporairement injoignable.',
            ];
        }
    }

    /**
     * Crée une session Hosted Checkout SebPay (MTN MoMo / Moov Money / Celtiis — XOF).
     *
     * @return array{checkout_url: ?string, provider_tx_id: ?string, notice: ?string}
     */
    private function createSebPayCheckout($user, array $plan, string $ref): array
    {
        $publicKey = trim((string) env('SEBPAY_PUBLIC_KEY', ''));
        $secretKey = trim((string) env('SEBPAY_SECRET_KEY', ''));
        if ($publicKey === '' || $secretKey === '') {
            return [
                'checkout_url' => null,
                'provider_tx_id' => null,
                'notice' => 'Passerelle SebPay prête (ajoutez SEBPAY_PUBLIC_KEY et SEBPAY_SECRET_KEY sur Railway pour activer le lien).',
            ];
        }

        $baseUrl = $this->resolveSebPayBaseUrl($publicKey);
        $frontendUrl = rtrim((string) env('APP_FRONTEND_URL', 'https://compta-guide.vercel.app'), '/');
        $backendUrl = rtrim((string) env('APP_URL', 'https://compta-guide-production.up.railway.app'), '/');
        $redirectUrl = "{$frontendUrl}/#/dashboard?payment_ref={$ref}&provider=sebpay";

        try {
            $res = Http::withHeaders([
                'X-Public-Key' => $publicKey,
                'X-Secret-Key' => $secretKey,
            ])->acceptJson()->timeout(10)->post("{$baseUrl}/checkout/sessions", [
                'amount' => (int) $plan['amount_xof'],
                'currency' => 'XOF',
                'external_reference' => $ref,
                'description' => "Compta Guide — {$plan['name']} ({$ref})",
                'redirect_url' => $redirectUrl,
                'return_url' => $redirectUrl,
                'cancel_url' => "{$frontendUrl}/#/dashboard?payment_cancelled=1&provider=sebpay",
                'callback_url' => "{$backendUrl}/api/v1/webhooks/payments/sebpay",
                'customer' => [
                    'name' => (string) ($user->name ?: 'Étudiant Compta Guide'),
                    'email' => (string) $user->email,
                ],
                'metadata' => [
                    'transaction_ref' => $ref,
                    'plan_code' => $plan['code'],
                    'user_id' => (string) $user->id,
                ],
            ]);

            if (! $res->successful()) {
                $errMsg = $res->json('message') ?? $res->json('error') ?? "SebPay HTTP {$res->status()}";
                if (is_array($errMsg)) {
                    $errMsg = (string) ($errMsg['message'] ?? json_encode($errMsg));
                }

                return [
                    'checkout_url' => null,
                    'provider_tx_id' => null,
                    'notice' => "Passerelle SebPay : {$errMsg}",
                ];
            }

            $json = $res->json();
            $data = is_array($json['data'] ?? null) ? $json['data'] : $json;
            $checkoutUrl = $data['checkout_url'] ?? $data['url'] ?? $json['checkout_url'] ?? null;
            $providerTxId = $data['id'] ?? $data['session_id'] ?? $json['id'] ?? null;

            return [
                'checkout_url' => is_string($checkoutUrl) ? $checkoutUrl : null,
                'provider_tx_id' => $providerTxId !== null ? (string) $providerTxId : null,
                'notice' => $checkoutUrl ? null : 'Session SebPay créée mais lien de paiement indisponible.',
            ];
        } catch (\Throwable) {
            return [
                'checkout_url' => null,
                'provider_tx_id' => null,
                'notice' => 'Passerelle SebPay temporairement injoignable.',
            ];
        }
    }

    private function resolveSebPayBaseUrl(string $publicKey): string
    {
        $explicit = trim((string) env('SEBPAY_API_URL', ''));
        if ($explicit !== '') {
            return rtrim($explicit, '/');
        }
        $envMode = strtolower(trim((string) env('SEBPAY_ENV', 'live')));
        $isSandbox = $envMode === 'sandbox' || $envMode === 'test' || str_starts_with($publicKey, 'pk_test_');

        return $isSandbox
            ? 'https://api.sandbox.sebpay.bj/api/v1'
            : 'https://newapi.sebpay.africa/api/v1';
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

        $secret = match ($provider) {
            'fedapay' => (string) env('FEDAPAY_WEBHOOK_SECRET', ''),
            'saspay' => (string) env('SASPAY_WEBHOOK_SECRET', ''),
            'sebpay' => (string) env('SEBPAY_WEBHOOK_SECRET', ''),
            default => (string) env('KKIAPAY_WEBHOOK_SECRET', ''),
        };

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

        // Ping de vérification ou événement signé non-transaction (ex. SasPay webhook.test / ping)
        $eventName = strtolower((string) ($request->header('X-Webhook-Event') ?: $request->input('event', '')));
        if ($eventName === 'webhook.test' || $eventName === 'ping' || $eventName === 'webhook.verify') {
            return response()->json(['data' => ['status' => 'ok', 'event' => $eventName]]);
        }

        // Normalisation du payload officiel FedaPay (entity.*), SasPay (data.*) ou format direct
        $payload = $request->all();
        $entity = is_array($payload['entity'] ?? null) ? $payload['entity'] : null;
        $sasData = is_array($payload['data'] ?? null) ? $payload['data'] : null;

        $txRef = $payload['transaction_ref']
            ?? ($payload['external_reference'] ?? null)
            ?? ($entity['custom_metadata']['transaction_ref'] ?? null)
            ?? ($sasData['metadata']['transaction_ref'] ?? null)
            ?? ($sasData['external_reference'] ?? null)
            ?? ($sasData['reference'] ?? null);
        $providerTxId = $payload['provider_tx_id']
            ?? (isset($payload['transaction_id']) ? (string) $payload['transaction_id'] : null)
            ?? (isset($entity['id']) ? (string) $entity['id'] : null)
            ?? (isset($sasData['id']) ? (string) $sasData['id'] : null);
        $rawStatus = (string) ($payload['status'] ?? ($entity['status'] ?? ($sasData['status'] ?? ($sasData['payment_status'] ?? ''))));
        if ($rawStatus === '' && in_array($eventName, ['checkout.approved', 'collection.approved', 'payment.succeeded', 'checkout.session.completed'], true)) {
            $rawStatus = 'approved';
        } elseif ($rawStatus === '' && in_array($eventName, ['checkout.rejected', 'collection.rejected', 'payment.failed', 'checkout.session.expired'], true)) {
            $rawStatus = 'failed';
        }

        $normalizedStatus = match (strtolower($rawStatus)) {
            'approved', 'completed', 'success', 'succeeded', 'paid' => Payment::STATUS_APPROVED,
            'rejected', 'declined', 'canceled', 'cancelled', 'failed', 'expired' => Payment::STATUS_FAILED,
            'refunded' => Payment::STATUS_REFUNDED,
            default => $rawStatus,
        };

        // Si le payload signé ne concerne pas une transaction finale (ex. ping de validation SasPay), acquitter 200 OK
        if (! $txRef || ! in_array($normalizedStatus, [
            Payment::STATUS_APPROVED,
            Payment::STATUS_FAILED,
            Payment::STATUS_REFUNDED,
        ], true)) {
            return response()->json([
                'data' => ['status' => 'acknowledged', 'event' => $eventName !== '' ? $eventName : 'ping'],
            ]);
        }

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
                if ($payment->duration_days > 0) {
                    $baseDate = ($user->premium_until && $user->premium_until->isFuture())
                        ? $user->premium_until
                        : now();
                    $user->plan = 'premium';
                    $user->premium_until = $baseDate->copy()->addDays($payment->duration_days);
                    $user->save();
                }

                $this->activityLogger->log(
                    $user,
                    'payment.approved',
                    $payment,
                    "Paiement {$payment->plan_code} validé ({$payment->amount_xof} F CFA via {$payment->provider})",
                    ['amount_xof' => $payment->amount_xof, 'premium_until' => $user->premium_until?->toIso8601String()],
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

        // 1. Format officiel FedaPay (X-FEDAPAY-SIGNATURE: t=...,s=...) & SebPay (X-SebPay-Webhook-Signature: t=...,v1=...)
        if ($provider === 'fedapay' || $provider === 'sebpay') {
            $sigHeader = $provider === 'sebpay'
                ? (string) $request->header('X-SebPay-Webhook-Signature', '')
                : (string) $request->header('X-FEDAPAY-SIGNATURE', '');
            if ($sigHeader !== '') {
                $timestamp = '';
                $signatures = [];
                foreach (explode(',', $sigHeader) as $item) {
                    $kv = explode('=', trim($item), 2);
                    if (count($kv) !== 2) {
                        continue;
                    }
                    if ($kv[0] === 't') {
                        $timestamp = $kv[1];
                    } elseif ($kv[0] === 's' || $kv[0] === 'v1') {
                        $signatures[] = strtolower($kv[1]);
                    }
                }
                if ($timestamp !== '' && $signatures !== []) {
                    if ($provider === 'sebpay' && abs(time() - (int) $timestamp) > 300) {
                        return false;
                    }
                    $expected = strtolower(hash_hmac('sha256', "{$timestamp}.{$rawBody}", $secret));
                    foreach ($signatures as $candidate) {
                        if ($candidate !== '' && hash_equals($expected, $candidate)) {
                            return true;
                        }
                    }

                    return false;
                }
            }
        }

        // 2. Format officiel SasPay : X-Webhook-Signature + X-Webhook-Timestamp -> HMAC-SHA256("{timestamp}.{rawBody}")
        $timestampHeader = trim((string) $request->header('X-Webhook-Timestamp', ''));
        $providedSig = strtolower(trim((string) ($request->header('X-Webhook-Signature') ?: $request->header('X-SasPay-Signature', ''))));
        if ($providedSig === '') {
            return false;
        }

        if ($timestampHeader !== '') {
            $tsInt = (int) $timestampHeader;
            if ($tsInt > 0 && abs(time() - $tsInt) <= 300) {
                $expectedTs = strtolower(hash_hmac('sha256', "{$timestampHeader}.{$rawBody}", $secret));
                if (hash_equals($expectedTs, $providedSig)) {
                    return true;
                }
            }
        }

        // 3. Format HMAC-SHA256 direct : HMAC-SHA256(rawBody)
        return hash_equals(strtolower(hash_hmac('sha256', $rawBody, $secret)), $providedSig);
    }
}
