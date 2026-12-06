<?php

namespace Tests\Feature\Api\V1;

use App\Models\Chapter;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolesAndPermissionsTest extends TestCase
{
    use RefreshDatabase;

    private function userWithRole(string $roleSlug): array
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $user = User::factory()->create();
        $user->role = $roleSlug;
        $user->save();

        $role = Role::where('slug', $roleSlug)->firstOrFail();
        $user->roles()->syncWithoutDetaching([$role->id]);

        $token = $user->createToken('rbac-test', $user->abilitiesForRole())->plainTextToken;

        return [$user, $token];
    }

    public function test_seeder_creates_4_roles_and_24_permissions(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->assertDatabaseCount('roles', 4);
        $this->assertDatabaseCount('permissions', 24);

        foreach (['super_admin', 'admin_contenu', 'editeur', 'utilisateur'] as $slug) {
            $this->assertDatabaseHas('roles', ['slug' => $slug]);
        }

        $this->assertSame(24, Role::where('slug', 'super_admin')->firstOrFail()->permissions()->count());
        $this->assertSame(22, Role::where('slug', 'admin_contenu')->firstOrFail()->permissions()->count());
        $this->assertSame(16, Role::where('slug', 'editeur')->firstOrFail()->permissions()->count());
        $this->assertSame(5, Role::where('slug', 'utilisateur')->firstOrFail()->permissions()->count());
    }

    public function test_super_admin_has_full_access_including_users_settings_logs_and_delete(): void
    {
        [$user, $token] = $this->userWithRole(Role::SUPER_ADMIN);

        $this->assertTrue($user->can('users.manage'));
        $this->assertTrue($user->can('settings.manage'));
        $this->assertTrue($user->can('logs.view'));
        $this->assertTrue($user->can('courses.delete'));

        $this->withToken($token)->getJson('/api/v1/admin/users')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/settings')->assertOk();
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertOk();

        $chapter = Chapter::create(['level_id' => 'l1', 'slug' => 'ch-del-sa', 'title' => 'Chapitre SA']);
        $this->withToken($token)->deleteJson("/api/v1/admin/chapters/{$chapter->id}")->assertOk();
    }

    public function test_admin_contenu_can_manage_content_and_logs_but_not_users_or_settings(): void
    {
        [$user, $token] = $this->userWithRole(Role::ADMIN_CONTENU);

        $this->assertTrue($user->can('courses.delete'));
        $this->assertTrue($user->can('media.manage'));
        $this->assertTrue($user->can('logs.view'));
        $this->assertFalse($user->can('users.manage'));
        $this->assertFalse($user->can('settings.manage'));

        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertOk();

        $chapter = Chapter::create(['level_id' => 'l1', 'slug' => 'ch-del-ac', 'title' => 'Chapitre AC']);
        $this->withToken($token)->deleteJson("/api/v1/admin/chapters/{$chapter->id}")->assertOk();

        // Interdit : users.manage et settings.manage
        $this->withToken($token)->getJson('/api/v1/admin/users')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        $this->withToken($token)->getJson('/api/v1/admin/settings')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_editeur_can_create_and_update_but_cannot_delete_or_view_logs_or_users(): void
    {
        [$user, $token] = $this->userWithRole(Role::EDITEUR);

        $this->assertTrue($user->can('courses.create'));
        $this->assertTrue($user->can('courses.update'));
        $this->assertTrue($user->can('media.manage'));
        $this->assertFalse($user->can('courses.delete'));
        $this->assertFalse($user->can('logs.view'));
        $this->assertFalse($user->can('users.manage'));

        // Autorisé : créer & modifier un chapitre
        $created = $this->withToken($token)->postJson('/api/v1/admin/chapters', [
            'level_id' => 'l1',
            'title' => 'Chapitre Éditeur',
        ])->assertCreated();

        $id = $created->json('data.id');

        $this->withToken($token)->putJson("/api/v1/admin/chapters/{$id}", [
            'level_id' => 'l1',
            'title' => 'Chapitre Éditeur modifié',
        ])->assertOk();

        // Interdit : supprimer (courses.delete), logs (logs.view), users (users.manage)
        $this->withToken($token)->deleteJson("/api/v1/admin/chapters/{$id}")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        $this->withToken($token)->getJson('/api/v1/admin/users')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_utilisateur_is_denied_all_admin_routes(): void
    {
        [$user, $token] = $this->userWithRole(Role::UTILISATEUR);

        $this->assertTrue($user->can('courses.view'));
        $this->assertFalse($user->can('courses.create'));
        $this->assertFalse($user->can('users.manage'));

        $this->withToken($token)->getJson('/api/v1/admin/status')->assertForbidden();
        $this->withToken($token)->postJson('/api/v1/admin/chapters', [
            'level_id' => 'l1',
            'title' => 'Interdit',
        ])->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/users')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertForbidden();
    }
}
