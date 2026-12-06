<?php

namespace Tests\Feature\Database;

use App\Models\ActivityLog;
use App\Models\Answer;
use App\Models\Category;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\GlossaryTerm;
use App\Models\Level;
use App\Models\Media;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\Role;
use App\Models\User;
use App\Services\ActivityLogger;
use Database\Seeders\RoleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class SchemaCoherenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_15_required_tables_exist(): void
    {
        $requiredTables = [
            'users',
            'roles',
            'role_user',
            'categories',
            'levels',
            'courses',
            'chapters',
            'exercises',
            'quizzes',
            'questions',
            'answers',
            'fiches',
            'glossary_terms',
            'media',
            'activity_logs',
        ];

        foreach ($requiredTables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Table manquante : {$table}");
        }
    }

    public function test_roles_and_role_user_pivot_work_properly(): void
    {
        $this->seed(RoleSeeder::class);
        $this->assertDatabaseCount('roles', 3);

        $admin = User::factory()->create();
        $teacher = User::factory()->create();
        $roleTeacher = Role::where('slug', 'teacher')->firstOrFail();

        $teacher->roles()->attach($roleTeacher->id, ['assigned_by' => $admin->id]);

        $this->assertTrue($teacher->hasRole('teacher'));
        $this->assertSame(1, $roleTeacher->users()->count());
    }

    public function test_course_hierarchy_ordering_media_and_soft_deletes(): void
    {
        $author = User::factory()->create();

        $category = Category::create([
            'slug' => 'comptabilite-generale',
            'name' => 'Comptabilité Générale',
            'position' => 1,
            'status' => Category::STATUS_PUBLISHED,
        ]);

        $level = Level::create([
            'code' => 'l1',
            'slug' => 'premiere-annee',
            'short_name' => '1re année',
            'name' => 'Comptabilité Générale I',
            'position' => 1,
            'status' => Level::STATUS_PUBLISHED,
        ]);

        $course = Course::create([
            'level_id' => $level->id,
            'category_id' => $category->id,
            'slug' => 'syscohada-l1',
            'title' => 'Initiation SYSCOHADA',
            'position' => 1,
            'status' => Course::STATUS_PUBLISHED,
            'published_at' => now(),
            'created_by' => $author->id,
        ]);

        // Création volontaire hors ordre pour vérifier le tri par position
        $ch2 = Chapter::create([
            'level_id' => 'l1',
            'course_id' => $course->id,
            'slug' => 'bilan',
            'position' => 2,
            'title' => 'Le Bilan',
            'status' => Chapter::STATUS_PUBLISHED,
            'created_by' => $author->id,
        ]);

        $ch1 = Chapter::create([
            'level_id' => 'l1',
            'course_id' => $course->id,
            'slug' => 'generalites',
            'position' => 1,
            'title' => 'Généralités',
            'status' => Chapter::STATUS_PUBLISHED,
            'created_by' => $author->id,
        ]);

        $orderedSlugs = $course->chapters->pluck('slug')->all();
        $this->assertSame(['generalites', 'bilan'], $orderedSlugs);

        $exercise = Exercise::create([
            'level_id' => 'l1',
            'course_id' => $course->id,
            'chapter_id' => $ch2->id,
            'slug' => 'ex-bilan-1',
            'position' => 1,
            'title' => 'Établir un bilan d\'ouverture',
            'type' => 'bilan',
            'status' => 'published',
            'created_by' => $author->id,
        ]);

        $fiche = Fiche::create([
            'level_id' => $level->id,
            'course_id' => $course->id,
            'chapter_id' => $ch1->id,
            'slug' => 'fiche-generalites',
            'title' => 'Fiche : Principes OHADA',
            'key_points' => ['Continuité', 'Prudence'],
            'position' => 1,
            'status' => Fiche::STATUS_PUBLISHED,
            'created_by' => $author->id,
        ]);

        $media = $ch1->media()->create([
            'disk' => 's3',
            'path' => 'private/pdfs/l1/generalites.pdf',
            'original_name' => 'generalites.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => 124000,
            'visibility' => 'private',
            'uploaded_by' => $author->id,
        ]);

        $this->assertSame($ch1->id, $fiche->chapter->id);
        $this->assertSame($ch2->id, $exercise->chapter->id);
        $this->assertSame($ch1->id, $media->mediable->id);

        // Soft delete (archivage réversible)
        $fiche->delete();
        $this->assertSoftDeleted('fiches', ['id' => $fiche->id]);
        $this->assertNotNull(Fiche::withTrashed()->find($fiche->id));
    }

    public function test_quiz_questions_answers_ordering_and_cascade_delete(): void
    {
        $quiz = Quiz::create([
            'slug' => 'quiz-tva-l1',
            'title' => 'Quiz TVA Bénin',
            'duration_minutes' => 15,
            'passing_score' => 70,
            'status' => Quiz::STATUS_PUBLISHED,
        ]);

        $q2 = Question::create([
            'quiz_id' => $quiz->id,
            'position' => 2,
            'type' => 'mcq',
            'prompt' => 'Compte de TVA récupérable sur achats ?',
            'points' => 2,
        ]);

        $q1 = Question::create([
            'quiz_id' => $quiz->id,
            'position' => 1,
            'type' => 'mcq',
            'prompt' => 'Taux de TVA au Bénin ?',
            'points' => 1,
        ]);

        Answer::create(['question_id' => $q1->id, 'position' => 2, 'label' => '18 %', 'is_correct' => true]);
        Answer::create(['question_id' => $q1->id, 'position' => 1, 'label' => '10 %', 'is_correct' => false]);

        $this->assertSame([$q1->id, $q2->id], $quiz->questions->pluck('id')->all());
        $this->assertSame(['10 %', '18 %'], $q1->answers->pluck('label')->all());

        // Suppression définitive d'une question -> ses réponses sont supprimées en cascade
        $q1->forceDelete();
        $this->assertDatabaseCount('answers', 0);
    }

    public function test_unique_slug_constraint_is_enforced_and_activity_logs_survive_actor_deletion(): void
    {
        $admin = User::factory()->create();
        $logger = app(ActivityLogger::class);

        $term = GlossaryTerm::create([
            'level_id' => 'l1',
            'term' => 'Actif',
            'slug' => 'actif',
            'definition' => 'Ensemble des emplois économiques.',
            'status' => 'published',
        ]);

        $log = $logger->log($admin, 'glossary.created', $term, 'Création du terme Actif', ['slug' => 'actif']);
        $this->assertSame($admin->id, $log->actor->id);

        // Si l'administrateur est supprimé, le journal d'audit reste intact (actor_id = null)
        $admin->delete();
        $log->refresh();
        $this->assertNull($log->actor_id);
        $this->assertDatabaseHas('activity_logs', ['id' => $log->id, 'action' => 'glossary.created']);

        // Unicité du slug sur quizzes
        Quiz::create(['slug' => 'slug-unique', 'title' => 'Quiz 1']);
        $this->expectException(QueryException::class);
        Quiz::create(['slug' => 'slug-unique', 'title' => 'Quiz 2']);
    }
}
