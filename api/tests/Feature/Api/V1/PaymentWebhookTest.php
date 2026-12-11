<?php

namespace Tests\Feature\Api\V1;

use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PaymentWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_plans_endpoint_returns_available_mobile_money_offers(): void
    {
        $response = $this->getJson('/api/v1/plans');

        $response->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonFragment(['code' => 'exam_pass_30d', 'amount_xof' => 1000])
            ->assertJsonFragment(['code' => 'semester_pass_120d', 'amount_xof' => 3000])
            ->assertJsonFragment(['code' => 'pdf_sujet', 'amount_xof' => 50])
            ->assertJsonFragment(['code' => 'pdf_corrige', 'amount_xof' => 50])
            ->assertJsonFragment(['code' => 'pdf_complet', 'amount_xof' => 100]);
    }

    public function test_student_checkout_and_signed_webhook_activates_premium_idempotently(): void
    {
        $secret = 'test_fedapay_hmac_secret_2026';
        putenv("FEDAPAY_WEBHOOK_SECRET={$secret}");
        $_ENV['FEDAPAY_WEBHOOK_SECRET'] = $secret;
        $_SERVER['FEDAPAY_WEBHOOK_SECRET'] = $secret;

        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        Sanctum::actingAs($student);

        // 1. Création d'un checkout Mobile Money FedaPay
        $checkout = $this->postJson('/api/v1/payments/checkout', [
            'plan_code' => 'exam_pass_30d',
            'provider' => 'fedapay',
        ]);

        $checkout->assertCreated()
            ->assertJsonPath('data.provider', 'fedapay')
            ->assertJsonPath('data.amount_xof', 1000)
            ->assertJsonPath('data.status', Payment::STATUS_PENDING);

        $ref = $checkout->json('data.transaction_ref');

        // 2. Rejet strict si signature HMAC invalide ou absente
        $payload = json_encode([
            'transaction_ref' => $ref,
            'status' => Payment::STATUS_APPROVED,
            'provider_tx_id' => 'FEDA-TX-998877',
        ], JSON_THROW_ON_ERROR);

        $this->call(
            'POST',
            '/api/v1/webhooks/payments/fedapay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_WEBHOOK_SIGNATURE' => 'bad_signature',
            ],
            $payload,
        )->assertUnauthorized()
            ->assertJsonPath('error.code', 'INVALID_WEBHOOK_SIGNATURE');

        // 3. Signature HMAC-SHA256 valide -> activation du plan premium
        $validSig = hash_hmac('sha256', $payload, $secret);

        $this->call(
            'POST',
            '/api/v1/webhooks/payments/fedapay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_WEBHOOK_SIGNATURE' => $validSig,
            ],
            $payload,
        )->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);
        $firstExpiry = $student->premium_until->toIso8601String();

        // 4. Idempotence : un second appel identique ne prolonge pas deux fois
        $this->call(
            'POST',
            '/api/v1/webhooks/payments/fedapay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_WEBHOOK_SIGNATURE' => $validSig,
            ],
            $payload,
        )->assertOk()
            ->assertJsonPath('data.status', 'already_processed');

        $student->refresh();
        $this->assertSame($firstExpiry, $student->premium_until->toIso8601String());

        // 5. Historique /payments/me renvoie le statut premium et la transaction
        $this->getJson('/api/v1/payments/me')
            ->assertOk()
            ->assertJsonPath('data.plan', 'premium')
            ->assertJsonCount(1, 'data.payments');
    }

    public function test_official_fedapay_signature_header_and_entity_payload_activates_premium(): void
    {
        $secret = 'wh_live_test_secret_fedapay_2026';
        putenv("FEDAPAY_WEBHOOK_SECRET={$secret}");
        $_ENV['FEDAPAY_WEBHOOK_SECRET'] = $secret;
        $_SERVER['FEDAPAY_WEBHOOK_SECRET'] = $secret;

        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        Sanctum::actingAs($student);

        $checkout = $this->postJson('/api/v1/payments/checkout', [
            'plan_code' => 'semester_pass_120d',
            'provider' => 'fedapay',
        ])->assertCreated();

        $ref = $checkout->json('data.transaction_ref');

        $fedaPayload = json_encode([
            'name' => 'transaction.approved',
            'entity' => [
                'id' => 987654,
                'status' => 'approved',
                'custom_metadata' => [
                    'transaction_ref' => $ref,
                ],
            ],
        ], JSON_THROW_ON_ERROR);

        $ts = '1765115000';
        $sig = hash_hmac('sha256', "{$ts}.{$fedaPayload}", $secret);

        $this->call(
            'POST',
            '/api/v1/webhooks/payments/fedapay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_FEDAPAY_SIGNATURE' => "t={$ts},s={$sig}",
            ],
            $fedaPayload,
        )->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);
    }

    public function test_saspay_checkout_and_signed_webhook_activates_premium(): void
    {
        $secret = 'saspay_wh_secret_test_2026';
        putenv("SASPAY_WEBHOOK_SECRET={$secret}");
        $_ENV['SASPAY_WEBHOOK_SECRET'] = $secret;
        $_SERVER['SASPAY_WEBHOOK_SECRET'] = $secret;

        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        Sanctum::actingAs($student);

        $checkout = $this->postJson('/api/v1/payments/checkout', [
            'plan_code' => 'exam_pass_30d',
            'provider' => 'saspay',
            'phone' => '+2290161000000',
            'network' => 'mtn_bj',
        ])->assertCreated()
            ->assertJsonPath('data.provider', 'saspay');

        $ref = $checkout->json('data.transaction_ref');

        $sasPayload = json_encode([
            'event' => 'transaction.success',
            'data' => [
                'id' => 'SP-TX-4455',
                'reference' => $ref,
                'status' => 'SUCCESS',
                'amount' => '1000.00',
                'currency' => 'XOF',
            ],
        ], JSON_THROW_ON_ERROR);

        $ts = (string) time();
        $sig = hash_hmac('sha256', "{$ts}.{$sasPayload}", $secret);

        // Vérification du ping webhook.test officiel SasPay
        $testPayload = json_encode(['event' => 'webhook.test', 'data' => []], JSON_THROW_ON_ERROR);
        $testSig = hash_hmac('sha256', "{$ts}.{$testPayload}", $secret);
        $this->call(
            'POST',
            '/api/v1/webhooks/payments/saspay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_WEBHOOK_EVENT' => 'webhook.test',
                'HTTP_X_WEBHOOK_TIMESTAMP' => $ts,
                'HTTP_X_WEBHOOK_SIGNATURE' => $testSig,
            ],
            $testPayload,
        )->assertOk()->assertJsonPath('data.event', 'webhook.test');

        $this->call(
            'POST',
            '/api/v1/webhooks/payments/saspay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_ACCEPT' => 'application/json',
                'HTTP_X_WEBHOOK_EVENT' => 'transaction.success',
                'HTTP_X_WEBHOOK_TIMESTAMP' => $ts,
                'HTTP_X_WEBHOOK_SIGNATURE' => $sig,
            ],
            $sasPayload,
        )->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);
    }

    public function test_admin_can_list_payments_and_manually_approve_pending_payment(): void
    {
        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        $payment = Payment::create([
            'user_id' => $student->id,
            'provider' => 'saspay',
            'transaction_ref' => 'CG-MANUAL123456',
            'plan_code' => 'exam_pass_30d',
            'amount_xof' => 1000,
            'duration_days' => 30,
            'status' => Payment::STATUS_PENDING,
        ]);

        // Un étudiant n'a pas accès à l'endpoint admin
        Sanctum::actingAs($student);
        $this->getJson('/api/v1/admin/payments')->assertForbidden();

        // Le super_admin peut lister et approuver manuellement
        $admin = User::factory()->create(['role' => 'super_admin']);
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('stats.pending_count', 1)
            ->assertJsonPath('stats.total_revenue_xof', 0);

        $this->postJson("/api/v1/admin/payments/{$payment->id}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);

        $this->getJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('stats.approved_count', 1)
            ->assertJsonPath('stats.total_revenue_xof', 1000)
            ->assertJsonPath('stats.active_premium_users', 1);
    }

    public function test_one_time_pdf_payment_does_not_grant_subscription_pass(): void
    {
        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        Sanctum::actingAs($student);

        $checkout = $this->postJson('/api/v1/payments/checkout', [
            'plan_code' => 'pdf_complet',
            'provider' => 'fedapay',
        ])->assertCreated()
            ->assertJsonPath('data.amount_xof', 100);

        $payment = Payment::query()->where('transaction_ref', $checkout->json('data.transaction_ref'))->firstOrFail();

        $admin = User::factory()->create(['role' => 'super_admin']);
        Sanctum::actingAs($admin);

        $this->postJson("/api/v1/admin/payments/{$payment->id}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('free', $student->plan);
        $this->assertNull($student->premium_until);
    }

    public function test_verify_endpoint_automatically_activates_pass_when_provider_confirms_payment(): void
    {
        putenv('FEDAPAY_SECRET_KEY=sk_live_fake_verify_key');
        $_ENV['FEDAPAY_SECRET_KEY'] = 'sk_live_fake_verify_key';
        $_SERVER['FEDAPAY_SECRET_KEY'] = 'sk_live_fake_verify_key';

        Http::fake([
            'api.fedapay.com/v1/transactions/990011' => Http::response([
                'v1/transaction' => ['id' => 990011, 'status' => 'approved'],
            ], 200),
        ]);

        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        $payment = Payment::create([
            'user_id' => $student->id,
            'provider' => 'fedapay',
            'transaction_ref' => 'CG-AUTOVERIFY01',
            'plan_code' => 'exam_pass_30d',
            'amount_xof' => 1000,
            'duration_days' => 30,
            'status' => Payment::STATUS_PENDING,
            'metadata' => ['provider_tx_id' => '990011'],
        ]);

        Sanctum::actingAs($student);

        $this->postJson("/api/v1/payments/{$payment->id}/verify")
            ->assertOk()
            ->assertJsonPath('data.approved', true)
            ->assertJsonPath('data.plan', 'premium');

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);
    }

    public function test_one_time_pdf_payment_can_only_be_consumed_once_server_side(): void
    {
        $student = User::factory()->create(['plan' => 'free']);
        $payment = Payment::create([
            'user_id' => $student->id,
            'provider' => 'saspay',
            'transaction_ref' => 'CG-PDFCONSUME01',
            'plan_code' => 'pdf_sujet',
            'amount_xof' => 50,
            'duration_days' => 0,
            'status' => Payment::STATUS_APPROVED,
            'paid_at' => now(),
        ]);

        Sanctum::actingAs($student);

        // Première consommation autorisée
        $this->postJson("/api/v1/payments/{$payment->id}/consume")
            ->assertOk()
            ->assertJsonPath('data.consumed', true);

        // Seconde consommation rejetée (409 ALREADY_CONSUMED)
        $this->postJson("/api/v1/payments/{$payment->id}/consume")
            ->assertStatus(409)
            ->assertJsonPath('error.code', 'ALREADY_CONSUMED');
    }

    public function test_admin_can_delete_and_purge_test_payments_to_reset_revenue_counters(): void
    {
        $student = User::factory()->create(['plan' => 'free']);
        $p1 = Payment::create([
            'user_id' => $student->id,
            'provider' => 'saspay',
            'transaction_ref' => 'CG-TESTDEL01',
            'plan_code' => 'pass_examen_30j',
            'amount_xof' => 1000,
            'duration_days' => 30,
            'status' => Payment::STATUS_APPROVED,
            'paid_at' => now(),
        ]);
        Payment::create([
            'user_id' => $student->id,
            'provider' => 'fedapay',
            'transaction_ref' => 'CG-TESTDEL02',
            'plan_code' => 'pass_semestre',
            'amount_xof' => 3000,
            'duration_days' => 120,
            'status' => Payment::STATUS_APPROVED,
            'paid_at' => now(),
        ]);

        // Un étudiant ne peut pas purger les paiements (403)
        Sanctum::actingAs($student);
        $this->deleteJson('/api/v1/admin/payments')->assertForbidden();

        // Le super_admin supprime une transaction puis purge tout pour remettre à 0 F CFA
        $admin = User::factory()->create(['role' => 'super_admin']);
        Sanctum::actingAs($admin);

        $this->deleteJson("/api/v1/admin/payments/{$p1->id}")
            ->assertOk()
            ->assertJsonPath('data.deleted', true);

        $this->getJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('stats.total_revenue_xof', 3000);

        $this->deleteJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('data.deleted_count', 1);

        $this->getJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('stats.total_revenue_xof', 0)
            ->assertJsonPath('stats.month_revenue_xof', 0)
            ->assertJsonPath('stats.approved_count', 0);
    }

    public function test_sebpay_checkout_and_signed_webhook_activates_premium(): void
    {
        putenv('SEBPAY_WEBHOOK_SECRET=whsec_sebpay_test_secret_123');
        $_ENV['SEBPAY_WEBHOOK_SECRET'] = 'whsec_sebpay_test_secret_123';

        $student = User::factory()->create(['plan' => 'free', 'premium_until' => null]);
        Sanctum::actingAs($student);

        $checkout = $this->postJson('/api/v1/payments/checkout', [
            'plan_code' => 'exam_pass_30d',
            'provider' => 'sebpay',
        ])->assertCreated()
            ->assertJsonPath('data.provider', 'sebpay')
            ->assertJsonPath('data.amount_xof', 1000);

        $txRef = (string) $checkout->json('data.transaction_ref');

        $payload = json_encode([
            'event_id' => 'evt_sebpay_001',
            'event' => 'checkout.approved',
            'transaction_id' => 'sb_tx_998877',
            'external_reference' => $txRef,
            'status' => 'approved',
            'amount' => 1000,
            'currency' => 'XOF',
        ], JSON_THROW_ON_ERROR);

        $ts = (string) time();
        $v1 = hash_hmac('sha256', "{$ts}.{$payload}", 'whsec_sebpay_test_secret_123');

        // Signature invalide -> 401
        $this->call('POST', '/api/v1/webhooks/payments/sebpay', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_SEBPAY_WEBHOOK_SIGNATURE' => "t={$ts},v1=invalid",
        ], $payload)->assertUnauthorized();

        // Signature SebPay V2 valide (supporte également la rotation multi-v1) -> 200 + activation automatique du Pass
        $this->call('POST', '/api/v1/webhooks/payments/sebpay', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_SEBPAY_WEBHOOK_SIGNATURE' => "t={$ts},v1=old_rotated_sig,v1={$v1}",
        ], $payload)->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_APPROVED);

        $student->refresh();
        $this->assertSame('premium', $student->plan);
        $this->assertNotNull($student->premium_until);
        $this->assertTrue($student->premium_until->isFuture());
    }
}
