<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use App\Services\HtmlSanitizer;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_api_responses_include_security_headers_and_no_store_on_admin_and_auth(): void
    {
        $publicRes = $this->getJson('/api/v1/health');
        $publicRes->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

        $admin = User::factory()->create(['role' => 'super_admin']);
        $token = $admin->createToken('test')->plainTextToken;

        $adminRes = $this->withToken($token)->getJson('/api/v1/admin/status');
        $adminRes->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Pragma', 'no-cache');
        $this->assertStringContainsString('no-store', (string) $adminRes->headers->get('Cache-Control'));
    }

    public function test_private_media_download_sets_private_no_store_cache_header(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'super_admin']);
        $token = $admin->createToken('test')->plainTextToken;

        $pdf = UploadedFile::fake()->create('confidentiel.pdf', 30, 'application/pdf');
        $up = $this->withToken($token)->post('/api/v1/admin/media', [
            'file' => $pdf,
            'visibility' => 'private',
        ], ['Accept' => 'application/json'])->assertCreated();

        $signedUrl = (string) $up->json('data.url');
        $dl = $this->get($signedUrl);
        $dl->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->assertStringContainsString('no-store', (string) $dl->headers->get('Cache-Control'));
    }

    public function test_html_sanitizer_strips_advanced_xss_vectors(): void
    {
        $sanitizer = new HtmlSanitizer();
        $dirty = '<div style="background:url(javascript:alert(1))" onclick="x()">Texte</div>'
            .'<iframe src="https://evil.test"></iframe>'
            .'<svg onload="alert(2)"><script>alert(3)</script></svg>'
            .'<p formaction="vbscript:msgbox(1)">OK</p>';

        $clean = $sanitizer->clean($dirty);

        $this->assertStringContainsString('Texte', $clean);
        $this->assertStringContainsString('OK', $clean);
        $this->assertStringNotContainsString('style=', $clean);
        $this->assertStringNotContainsString('onclick', $clean);
        $this->assertStringNotContainsString('<iframe', $clean);
        $this->assertStringNotContainsString('<svg', $clean);
        $this->assertStringNotContainsString('formaction', $clean);
        $this->assertStringNotContainsString('vbscript', $clean);
    }

    public function test_role_change_revokes_all_active_user_tokens(): void
    {
        $superAdmin = User::factory()->create(['role' => 'super_admin']);
        $superToken = $superAdmin->createToken('super')->plainTextToken;

        $editor = User::factory()->create(['role' => 'editeur']);
        $editorToken = $editor->createToken('editor-device')->plainTextToken;

        // Avant rétrogradation : le token éditeur fonctionne sur l'espace admin
        $this->withToken($editorToken)->getJson('/api/v1/admin/status')->assertOk();

        // Rétrogradation en utilisateur simple par le super_admin
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($superToken)->patchJson("/api/v1/admin/users/{$editor->id}", [
            'role' => 'utilisateur',
        ])->assertOk()->assertJsonPath('data.role', 'utilisateur');

        // Tous les tokens actifs de l'utilisateur rétrogradé ont été immédiatement révoqués (401)
        $this->assertSame(0, $editor->tokens()->count());
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($editorToken)->getJson('/api/v1/auth/me')->assertUnauthorized();
    }
}
