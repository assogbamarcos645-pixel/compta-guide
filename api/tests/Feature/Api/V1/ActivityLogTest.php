<?php

namespace Tests\Feature\Api\V1;

use App\Models\Level;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ActivityLogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);
    }

    public function test_admin_actions_are_logged_with_actor_resource_result_and_technical_audit_info(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'super_admin']);
        $targetUser = User::factory()->create(['role' => 'utilisateur', 'plan' => 'free']);
        $l1 = Level::where('code', 'l1')->firstOrFail();

        $token = $admin->createToken('test')->plainTextToken;

        // 1. Création de cours
        $courseRes = $this->withToken($token)->postJson('/api/v1/admin/courses', [
            'level_id' => $l1->id,
            'title' => 'Cours Audit SYSCOHADA',
            'status' => 'draft',
        ])->assertCreated();
        $courseId = $courseRes->json('data.id');

        // 2. Modification + publication de cours
        $this->withToken($token)->patchJson("/api/v1/admin/courses/{$courseId}", [
            'status' => 'published',
        ])->assertOk();

        // 3. Suppression de cours
        $this->withToken($token)->deleteJson("/api/v1/admin/courses/{$courseId}")->assertOk();

        // 4. Upload de média
        $pdf = UploadedFile::fake()->create('support-audit.pdf', 100, 'application/pdf');
        $this->withToken($token)->post('/api/v1/admin/media', [
            'file' => $pdf,
            'visibility' => 'public',
        ], ['Accept' => 'application/json'])->assertCreated();

        // 5. Modification d'un utilisateur (rôle + plan)
        $this->withToken($token)->patchJson("/api/v1/admin/users/{$targetUser->id}", [
            'role' => 'editeur',
            'plan' => 'premium',
        ])->assertOk()->assertJsonPath('data.role', 'editeur');

        // 6. Tentative de modification de son propre rôle -> refusée (422) et journalisée en échec
        $this->withToken($token)->patchJson("/api/v1/admin/users/{$admin->id}", [
            'role' => 'editeur',
        ])->assertStatus(422);

        // Consultation du journal : structure complète + pagination + filtres
        $logsRes = $this->withToken($token)->getJson('/api/v1/admin/activity-logs?per_page=10')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [[
                    'id',
                    'actor' => ['id', 'name', 'email', 'role'],
                    'action',
                    'resource_type',
                    'resource_id',
                    'result',
                    'description',
                    'technical' => ['ip_address', 'user_agent', 'method', 'path'],
                    'properties',
                    'created_at',
                ]],
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
            ]);

        $this->assertGreaterThanOrEqual(6, (int) $logsRes->json('meta.total'));

        // Filtre par resource_type=course
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs?resource_type=course')
            ->assertOk()
            ->assertJsonPath('meta.total', 3);

        // Filtre par resource_type=user et result=failure
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs?resource_type=user&result=failure')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.action', 'user.update_denied');

        // Filtre par resource_type=media
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs?resource_type=media')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.action', 'media.uploaded');

        // Détail d'une entrée spécifique
        $firstId = $logsRes->json('data.0.id');
        $this->withToken($token)->getJson("/api/v1/admin/activity-logs/{$firstId}")
            ->assertOk()
            ->assertJsonPath('data.id', $firstId);
    }

    public function test_activity_logs_endpoint_is_restricted_to_authorized_roles(): void
    {
        $contentAdmin = User::factory()->create(['role' => 'admin_contenu']);
        $editor = User::factory()->create(['role' => 'editeur']);
        $student = User::factory()->create(['role' => 'utilisateur']);

        // admin_contenu dispose de logs.view -> 200
        $this->withToken($contentAdmin->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/activity-logs')
            ->assertOk();

        // editeur ne dispose pas de logs.view -> 403
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($editor->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/activity-logs')
            ->assertForbidden();

        // utilisateur -> 403
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($student->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/activity-logs')
            ->assertForbidden();
    }
}
