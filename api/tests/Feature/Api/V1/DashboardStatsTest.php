<?php

namespace Tests\Feature\Api\V1;

use App\Models\ActivityLog;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\GlossaryTerm;
use App\Models\Level;
use App\Models\Quiz;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardStatsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);
    }

    public function test_dashboard_returns_exact_real_counts_and_respects_role_visibility(): void
    {
        $admin = User::factory()->create(['role' => 'super_admin']);
        $editor = User::factory()->create(['role' => 'editeur']);
        $student = User::factory()->create(['role' => 'utilisateur']);
        $l1 = Level::where('code', 'l1')->firstOrFail();

        Course::create(['level_id' => $l1->id, 'slug' => 'c-pub-1', 'title' => 'Cours 1', 'status' => 'published']);
        Course::create(['level_id' => $l1->id, 'slug' => 'c-pub-2', 'title' => 'Cours 2', 'status' => 'published']);
        Course::create(['level_id' => $l1->id, 'slug' => 'c-draft', 'title' => 'Cours Brouillon', 'status' => 'draft']);

        Exercise::create(['level_id' => 'l1', 'slug' => 'ex-1', 'title' => 'Exo 1', 'published' => true, 'status' => 'published']);
        Quiz::create(['level_id' => $l1->id, 'slug' => 'qz-1', 'title' => 'Quiz 1', 'status' => 'published']);
        Fiche::create(['level_id' => $l1->id, 'slug' => 'f-1', 'title' => 'Fiche 1', 'status' => 'draft']);
        GlossaryTerm::create(['level_id' => 'l1', 'term' => 'Actif', 'definition' => 'Emploi économique', 'published' => true, 'status' => 'published']);

        ActivityLog::create([
            'actor_id' => $admin->id,
            'action' => 'course.created',
            'subject_type' => Course::class,
            'subject_id' => 'c-pub-1',
            'description' => 'Cours créé pour test dashboard',
            'properties' => ['result' => 'success'],
            'ip_address' => '127.0.0.1',
        ]);

        // Super Admin : obtient toutes les stats réelles (utilisateurs + activité récente inclus)
        $this->withToken($admin->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.api_status', 'ok')
            ->assertJsonPath('data.courses.published', 2)
            ->assertJsonPath('data.courses.draft', 1)
            ->assertJsonPath('data.courses.total', 3)
            ->assertJsonPath('data.exercises.total', 1)
            ->assertJsonPath('data.quizzes.total', 1)
            ->assertJsonPath('data.fiches.draft', 1)
            ->assertJsonPath('data.glossary.published', 1)
            ->assertJsonPath('data.users.total', 3)
            ->assertJsonCount(1, 'data.recent_activity');

        // Éditeur : obtient les stats de contenu, mais users=null et recent_activity=null (pas de chiffres fictifs)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($editor->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.courses.published', 2)
            ->assertJsonPath('data.users', null)
            ->assertJsonPath('data.recent_activity', null);

        // Utilisateur standard : refusé (403)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($student->createToken('test')->plainTextToken)
            ->getJson('/api/v1/admin/dashboard/stats')
            ->assertForbidden();
    }
}
