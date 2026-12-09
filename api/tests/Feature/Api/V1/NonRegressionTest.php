<?php

namespace Tests\Feature\Api\V1;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Fiche;
use App\Models\Level;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Tests de non-régression couvrant les bugs et failles corrigés au fil du projet.
 */
class NonRegressionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);
    }

    public function test_regression_public_register_cannot_escalate_role_or_plan(): void
    {
        $res = $this->postJson('/api/v1/auth/register', [
            'name' => 'Test Etudiant',
            'email' => 'etudiant-sec@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'role' => 'super_admin',
            'plan' => 'premium',
        ])->assertCreated();

        $this->assertSame('student', $res->json('data.user.role'));
        $this->assertNotSame('super_admin', $res->json('data.user.role'));
    }

    public function test_regression_admin_user_update_persists_role_and_syncs_roles_pivot(): void
    {
        $admin = User::factory()->create(['role' => 'super_admin']);
        $target = User::factory()->create(['role' => 'utilisateur', 'plan' => 'free']);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->patchJson("/api/v1/admin/users/{$target->id}", [
                'role' => 'admin_contenu',
                'plan' => 'premium',
            ])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin_contenu')
            ->assertJsonPath('data.plan', 'premium');

        $target->refresh();
        $this->assertSame('admin_contenu', $target->role);
        $this->assertTrue($target->roles()->where('slug', 'admin_contenu')->exists());
    }

    public function test_regression_html_xss_payloads_are_sanitized_on_courses_and_exercises(): void
    {
        $l1 = Level::where('code', 'l1')->firstOrFail();
        $admin = User::factory()->create(['role' => 'super_admin']);
        $token = $admin->createToken('test')->plainTextToken;

        $xss = '<p>Texte sûr</p><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">Lien</a>';

        $courseRes = $this->withToken($token)->postJson('/api/v1/admin/courses', [
            'level_id' => $l1->id,
            'title' => 'Cours XSS',
            'content_html' => $xss,
            'status' => 'published',
        ])->assertCreated();

        $cleanCourse = (string) $courseRes->json('data.content_html');
        $this->assertStringContainsString('Texte sûr', $cleanCourse);
        $this->assertStringNotContainsString('<script>', $cleanCourse);
        $this->assertStringNotContainsString('onerror', $cleanCourse);
        $this->assertStringNotContainsString('javascript:', $cleanCourse);

        $exRes = $this->withToken($token)->postJson('/api/v1/admin/exercises', [
            'level_id' => 'l1',
            'type' => 'journal',
            'title' => 'Exercice XSS',
            'statement_html' => $xss,
            'correction_html' => $xss,
            'status' => 'published',
        ])->assertCreated();

        $this->assertStringNotContainsString('<script>', (string) $exRes->json('data.statement_html'));
        $this->assertStringNotContainsString('onerror', (string) $exRes->json('data.correction_html'));
    }

    public function test_regression_protected_deletes_return_409_until_forced(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $l1 = Level::where('code', 'l1')->firstOrFail();
        $admin = User::factory()->create(['role' => 'super_admin']);
        $token = $admin->createToken('test')->plainTextToken;

        // Cours avec chapitre -> 409 sans ?force=1
        $course = Course::create(['level_id' => $l1->id, 'slug' => 'c-prot', 'title' => 'Cours Protégé', 'status' => 'published']);
        Chapter::create(['level_id' => 'l1', 'course_id' => $course->id, 'slug' => 'ch-prot', 'title' => 'Chap', 'published' => true, 'status' => 'published']);

        $this->withToken($token)->deleteJson("/api/v1/admin/courses/{$course->id}")->assertStatus(409);
        $this->withToken($token)->deleteJson("/api/v1/admin/courses/{$course->id}?force=1")->assertOk();

        // Média attaché à une fiche -> 409 sans ?force=1
        $fiche = Fiche::create(['level_id' => $l1->id, 'slug' => 'f-prot', 'title' => 'Fiche Protégée', 'status' => 'published']);
        $pdf = UploadedFile::fake()->create('cours.pdf', 50, 'application/pdf');
        $up = $this->withToken($token)->post('/api/v1/admin/media', [
            'file' => $pdf,
            'visibility' => 'public',
            'resource_type' => 'fiche',
            'resource_id' => $fiche->id,
        ], ['Accept' => 'application/json'])->assertCreated();

        $mediaId = $up->json('data.id');
        $this->withToken($token)->deleteJson("/api/v1/admin/media/{$mediaId}")->assertStatus(409);
        $this->withToken($token)->deleteJson("/api/v1/admin/media/{$mediaId}?force=1")->assertOk();
    }

    public function test_regression_public_endpoints_ignore_draft_status_filter_injection(): void
    {
        $l1 = Level::where('code', 'l1')->firstOrFail();
        Course::create(['level_id' => $l1->id, 'slug' => 'secret-draft', 'title' => 'Brouillon Secret', 'status' => 'draft']);
        Fiche::create(['level_id' => $l1->id, 'slug' => 'secret-fiche', 'title' => 'Fiche Secrète', 'status' => 'draft']);

        $this->getJson('/api/v1/courses?status=draft')->assertOk()->assertJsonPath('meta.total', 0);
        $this->getJson('/api/v1/fiches?status=draft')->assertOk()->assertJsonPath('meta.total', 0);
    }

    public function test_admin_can_create_user_and_manage_free_pass_laissez_passer(): void
    {
        $admin = User::factory()->create(['role' => 'super_admin']);
        $adminToken = $admin->createToken('adm')->plainTextToken;

        $editeur = User::factory()->create(['role' => 'editeur']);
        $editeurToken = $editeur->createToken('ed')->plainTextToken;

        // Un éditeur ne peut pas créer d'utilisateur (403)
        $this->withToken($editeurToken)->postJson('/api/v1/admin/users', [
            'name' => 'Test Interdit',
            'email' => 'interdit@example.com',
            'password' => 'SecretPass123!',
        ])->assertForbidden();

        // Le super_admin crée un étudiant avec un Laissez-passer de 120 jours
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $created = $this->withToken($adminToken)->postJson('/api/v1/admin/users', [
            'name' => 'Étudiant Invité',
            'email' => 'invite@example.com',
            'password' => 'SecretPass123!',
            'role' => 'utilisateur',
            'pass_days' => 120,
        ])->assertCreated()
            ->assertJsonPath('data.plan', 'premium')
            ->assertJsonPath('data.role', 'utilisateur');

        $newUserId = $created->json('data.id');
        $newUser = User::findOrFail($newUserId);
        $this->assertNotNull($newUser->premium_until);
        $this->assertTrue($newUser->premium_until->isFuture());

        // L'étudiant invité peut se connecter et son Pass gratuit est actif sur /payments/my
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'invite@example.com',
            'password' => 'SecretPass123!',
        ])->assertOk();
        $studentToken = $login->json('data.token');

        $this->withToken($studentToken)->getJson('/api/v1/payments/me')
            ->assertOk()
            ->assertJsonPath('data.plan', 'premium');

        // Le super_admin révoque le Laissez-passer (pass_days = 0)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->patchJson("/api/v1/admin/users/{$newUserId}", [
            'pass_days' => 0,
        ])->assertOk()
            ->assertJsonPath('data.plan', 'free')
            ->assertJsonPath('data.premium_until', null);
    }
}
