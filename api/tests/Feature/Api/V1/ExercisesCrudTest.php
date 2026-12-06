<?php

namespace Tests\Feature\Api\V1;

use App\Models\Category;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Level;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExercisesCrudTest extends TestCase
{
    use RefreshDatabase;

    private function seedContext(): array
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $level = Level::create([
            'code' => 'l1',
            'slug' => 'premiere-annee',
            'short_name' => '1re année',
            'name' => 'Comptabilité Générale I',
            'position' => 1,
            'status' => Level::STATUS_PUBLISHED,
        ]);

        $category = Category::create([
            'slug' => 'facturation',
            'name' => 'Facturation & TVA',
            'position' => 1,
            'status' => Category::STATUS_PUBLISHED,
        ]);

        $course = Course::create([
            'level_id' => $level->id,
            'category_id' => $category->id,
            'slug' => 'compta-generale-1',
            'title' => 'Comptabilité Générale I',
            'status' => Course::STATUS_PUBLISHED,
        ]);

        $chapter = Chapter::create([
            'level_id' => 'l1',
            'course_id' => $course->id,
            'slug' => 'facture',
            'title' => 'La facture de doit',
            'position' => 1,
            'status' => Chapter::STATUS_PUBLISHED,
        ]);

        $admin = User::factory()->create();
        $admin->role = Role::ADMIN_CONTENU;
        $admin->save();
        $admin->roles()->attach(Role::where('slug', Role::ADMIN_CONTENU)->firstOrFail()->id);

        $editeur = User::factory()->create();
        $editeur->role = Role::EDITEUR;
        $editeur->save();
        $editeur->roles()->attach(Role::where('slug', Role::EDITEUR)->firstOrFail()->id);

        return [
            'category' => $category,
            'course' => $course,
            'chapter' => $chapter,
            'adminToken' => $admin->createToken('admin-ex', $admin->abilitiesForRole())->plainTextToken,
            'editeurToken' => $editeur->createToken('editeur-ex', $editeur->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_full_exercise_crud_search_filter_publish_and_correction_protection(): void
    {
        $ctx = $this->seedContext();

        // 1. Créer un exercice en brouillon avec correction privée (correction_public = false)
        $res = $this->withToken($ctx['adminToken'])->postJson('/api/v1/admin/exercises', [
            'level_id' => 'l1',
            'course_id' => $ctx['course']->id,
            'chapter_id' => $ctx['chapter']->id,
            'category_id' => $ctx['category']->id,
            'title' => 'Facture avec remise 5% et escompte 2%',
            'type' => 'facture',
            'difficulty' => 'Intermédiaire',
            'statement_html' => '<p>Brut 1 000 000 F CFA</p><script>xss()</script>',
            'correction_html' => '<p>Net commercial = 950 000 F CFA</p>',
            'correction_public' => false,
            'status' => Exercise::STATUS_DRAFT,
        ])->assertCreated();

        $id = $res->json('data.id');
        $this->assertStringNotContainsString('<script>', (string) $res->json('data.statement_html'));
        // En admin, la correction est toujours visible
        $this->assertStringContainsString('950 000', (string) $res->json('data.correction_html'));

        // 2. Brouillon invisible côté public
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/exercises')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/exercises/{$id}")->assertNotFound();

        // 3. Publication dédiée POST /api/v1/admin/exercises/{id}/publish
        $this->withToken($ctx['adminToken'])->postJson("/api/v1/admin/exercises/{$id}/publish")
            ->assertOk()
            ->assertJsonPath('data.status', 'published')
            ->assertJsonPath('data.published', true);

        // 4. Visible côté public, MAIS correction masquée tant que correction_public = false
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $publicDetail = $this->getJson("/api/v1/exercises/{$id}")
            ->assertOk()
            ->assertJsonPath('data.correction_public', false)
            ->assertJsonPath('data.correction_available', false);
        $this->assertArrayNotHasKey('correction_html', $publicDetail->json('data'));

        // Endpoint /correction bloqué tant que correction_public = false
        $this->getJson("/api/v1/exercises/{$id}/correction")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'CORRECTION_LOCKED');

        // 5. Recherche + filtres publics (q, category, course_id, chapter_id, type)
        $this->getJson("/api/v1/exercises?q=remise&category=facturation&course_id={$ctx['course']->id}&chapter_id={$ctx['chapter']->id}&type=facture")
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // 6. Déverrouillage pédagogique de la correction (PATCH)
        $this->withToken($ctx['editeurToken'])->patchJson("/api/v1/admin/exercises/{$id}", [
            'correction_public' => true,
        ])->assertOk()->assertJsonPath('data.correction_public', true);

        // Désormais la correction est accessible côté public
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/exercises/{$id}/correction")
            ->assertOk()
            ->assertJsonPath('data.correction_html', '<p>Net commercial = 950 000 F CFA</p>');

        // 7. Suppression refusée pour éditeur (403)
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/exercises/{$id}")
            ->assertForbidden();

        // 8. Archivage / suppression par admin_contenu
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/exercises/{$id}")
            ->assertOk()
            ->assertJsonPath('data.archived', true);

        $this->assertSoftDeleted('exercises', ['id' => $id]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'exercises.published']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'exercises.deleted']);
    }
}
