<?php

namespace Tests\Feature\Api\V1;

use App\Models\Chapter;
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

class ForbiddenAndPublicationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);
    }

    public function test_editor_is_forbidden_from_all_destructive_endpoints_and_sensitive_admin_screens(): void
    {
        $l1 = Level::where('code', 'l1')->firstOrFail();
        $editor = User::factory()->create(['role' => 'editeur']);
        $token = $editor->createToken('test')->plainTextToken;

        $course = Course::create(['level_id' => $l1->id, 'slug' => 'c-del', 'title' => 'Cours Del', 'status' => 'draft']);
        $chapter = Chapter::create(['level_id' => 'l1', 'slug' => 'ch-del', 'title' => 'Chap Del', 'published' => false, 'status' => 'draft']);
        $exercise = Exercise::create(['level_id' => 'l1', 'slug' => 'ex-del', 'title' => 'Ex Del', 'published' => false, 'status' => 'draft']);
        $quiz = Quiz::create(['level_id' => $l1->id, 'slug' => 'qz-del', 'title' => 'Quiz Del', 'status' => 'draft']);
        $fiche = Fiche::create(['level_id' => $l1->id, 'slug' => 'fi-del', 'title' => 'Fiche Del', 'status' => 'draft']);
        $term = GlossaryTerm::create(['level_id' => 'l1', 'term' => 'DelTerm', 'definition' => 'Def', 'published' => false, 'status' => 'draft']);

        $this->withToken($token)->deleteJson("/api/v1/admin/courses/{$course->id}")->assertForbidden();
        $this->withToken($token)->deleteJson("/api/v1/admin/chapters/{$chapter->id}")->assertForbidden();
        $this->withToken($token)->deleteJson("/api/v1/admin/exercises/{$exercise->id}")->assertForbidden();
        $this->withToken($token)->deleteJson("/api/v1/admin/quizzes/{$quiz->id}")->assertForbidden();
        $this->withToken($token)->deleteJson("/api/v1/admin/fiches/{$fiche->id}")->assertForbidden();
        $this->withToken($token)->deleteJson("/api/v1/admin/glossary-terms/{$term->id}")->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/users')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/activity-logs')->assertForbidden();
        $this->withToken($token)->getJson('/api/v1/admin/settings')->assertForbidden();
    }

    public function test_publication_lifecycle_strictly_controls_public_visibility_across_all_resources(): void
    {
        $l1 = Level::where('code', 'l1')->firstOrFail();
        $admin = User::factory()->create(['role' => 'super_admin']);
        $adminToken = $admin->createToken('test')->plainTextToken;

        $course = Course::create(['level_id' => $l1->id, 'slug' => 'pub-course', 'title' => 'Cours Cycle', 'status' => 'draft']);
        $chapter = Chapter::create(['level_id' => 'l1', 'slug' => 'pub-chap', 'title' => 'Chap Cycle', 'published' => false, 'status' => 'draft']);
        $exercise = Exercise::create(['level_id' => 'l1', 'slug' => 'pub-ex', 'title' => 'Ex Cycle', 'published' => false, 'status' => 'draft']);
        $quiz = Quiz::create(['level_id' => $l1->id, 'slug' => 'pub-quiz', 'title' => 'Quiz Cycle', 'status' => 'draft']);
        $fiche = Fiche::create(['level_id' => $l1->id, 'slug' => 'pub-fiche', 'title' => 'Fiche Cycle', 'status' => 'draft']);
        $term = GlossaryTerm::create(['level_id' => 'l1', 'term' => 'CycleTerm', 'definition' => 'Def', 'published' => false, 'status' => 'draft']);

        // Brouillons inaccessibles en public (404)
        $this->getJson('/api/v1/courses/pub-course')->assertNotFound();
        $this->getJson("/api/v1/chapters/{$chapter->id}")->assertNotFound();
        $this->getJson("/api/v1/exercises/{$exercise->id}")->assertNotFound();
        $this->getJson('/api/v1/quizzes/pub-quiz')->assertNotFound();
        $this->getJson('/api/v1/fiches/pub-fiche')->assertNotFound();
        $this->getJson("/api/v1/glossary-terms/{$term->id}")->assertNotFound();

        // Publication par admin
        $this->withToken($adminToken)->patchJson("/api/v1/admin/courses/{$course->id}", ['status' => 'published'])->assertOk();
        $this->withToken($adminToken)->patchJson("/api/v1/admin/chapters/{$chapter->id}", ['published' => true])->assertOk();
        $this->withToken($adminToken)->postJson("/api/v1/admin/exercises/{$exercise->id}/publish")->assertOk();
        $this->withToken($adminToken)->postJson("/api/v1/admin/quizzes/{$quiz->id}/publish", ['published' => true])->assertOk();
        $this->withToken($adminToken)->postJson("/api/v1/admin/fiches/{$fiche->id}/publish", ['published' => true])->assertOk();
        $this->withToken($adminToken)->postJson("/api/v1/admin/glossary-terms/{$term->id}/publish", ['published' => true])->assertOk();

        // Maintenant visibles en public (200)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/courses/pub-course')->assertOk();
        $this->getJson("/api/v1/chapters/{$chapter->id}")->assertOk();
        $this->getJson("/api/v1/exercises/{$exercise->id}")->assertOk();
        $this->getJson('/api/v1/quizzes/pub-quiz')->assertOk();
        $this->getJson('/api/v1/fiches/pub-fiche')->assertOk();
        $this->getJson("/api/v1/glossary-terms/{$term->id}")->assertOk();

        // Suppression -> redeviennent inaccessibles en public (404)
        $this->withToken($adminToken)->deleteJson("/api/v1/admin/courses/{$course->id}")->assertOk();
        $this->withToken($adminToken)->deleteJson("/api/v1/admin/fiches/{$fiche->id}")->assertOk();

        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/courses/pub-course')->assertNotFound();
        $this->getJson('/api/v1/fiches/pub-fiche')->assertNotFound();
    }
}
