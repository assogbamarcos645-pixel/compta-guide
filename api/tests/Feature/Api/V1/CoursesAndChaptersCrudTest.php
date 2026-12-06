<?php

namespace Tests\Feature\Api\V1;

use App\Models\Category;
use App\Models\Course;
use App\Models\Level;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoursesAndChaptersCrudTest extends TestCase
{
    use RefreshDatabase;

    private function seedContext(): array
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $l1 = Level::create([
            'code' => 'l1',
            'slug' => 'premiere-annee',
            'short_name' => '1re année',
            'name' => 'Comptabilité Générale I',
            'position' => 1,
            'status' => Level::STATUS_PUBLISHED,
        ]);

        $l2 = Level::create([
            'code' => 'l2',
            'slug' => 'deuxieme-annee',
            'short_name' => '2e année',
            'name' => 'Travaux d\'inventaire',
            'position' => 2,
            'status' => Level::STATUS_PUBLISHED,
        ]);

        $cat = Category::create([
            'slug' => 'syscohada',
            'name' => 'SYSCOHADA',
            'position' => 1,
            'status' => Category::STATUS_PUBLISHED,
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
            'l1' => $l1,
            'l2' => $l2,
            'cat' => $cat,
            'adminToken' => $admin->createToken('admin-test', $admin->abilitiesForRole())->plainTextToken,
            'editeurToken' => $editeur->createToken('editeur-test', $editeur->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_admin_can_create_update_list_filter_sort_and_paginate_courses(): void
    {
        $ctx = $this->seedContext();

        // 1. Créer un cours publié en L1
        $c1 = $this->withToken($ctx['adminToken'])->postJson('/api/v1/admin/courses', [
            'level_id' => $ctx['l1']->id,
            'category_id' => $ctx['cat']->id,
            'title' => 'Initiation à la comptabilité SYSCOHADA',
            'description' => 'Bases du bilan et de la partie double.',
            'content_html' => '<h3>Présentation</h3><p>Contenu</p><script>bad()</script>',
            'metadata' => ['duration_hours' => 24, 'tags' => ['bilan', 'ohada']],
            'position' => 1,
            'status' => Course::STATUS_PUBLISHED,
        ])->assertCreated();

        $c1Id = $c1->json('data.id');
        $this->assertSame('initiation-a-la-comptabilite-syscohada', $c1->json('data.slug'));
        $this->assertStringNotContainsString('<script>', (string) $c1->json('data.content_html'));
        $this->assertNotEmpty($c1->json('data.published_at'));

        // 2. Créer un cours brouillon en L2
        $c2 = $this->withToken($ctx['adminToken'])->postJson('/api/v1/admin/courses', [
            'level_id' => $ctx['l2']->id,
            'category_id' => $ctx['cat']->id,
            'title' => 'Amortissements et provisions',
            'description' => 'Travaux de fin d\'exercice.',
            'position' => 2,
            'status' => Course::STATUS_DRAFT,
        ])->assertCreated();

        $c2Slug = $c2->json('data.slug');

        // 3. Endpoint public GET /api/v1/courses : expose uniquement les publiés
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/courses')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $c1Id);

        // 4. Brouillon inaccessible en public par slug -> 404
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/courses/{$c2Slug}")
            ->assertNotFound();

        // 5. Mais visible pour un administrateur autorisé
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['adminToken'])->getJson("/api/v1/courses/{$c2Slug}")
            ->assertOk()
            ->assertJsonPath('data.status', 'draft');

        // 6. GET /api/v1/admin/courses avec filtres, recherche, tri, pagination
        $this->withToken($ctx['adminToken'])->getJson('/api/v1/admin/courses?per_page=1&sort=title&dir=asc')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.title', 'Amortissements et provisions');

        $this->withToken($ctx['adminToken'])->getJson('/api/v1/admin/courses?status=draft&level=l2&q=Amortissements')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // 7. PATCH partiel sur le cours 1
        $this->withToken($ctx['adminToken'])->patchJson("/api/v1/admin/courses/{$c1Id}", [
            'title' => 'Initiation SYSCOHADA (Mise à jour)',
            'metadata' => ['duration_hours' => 30],
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Initiation SYSCOHADA (Mise à jour)')
            ->assertJsonPath('data.metadata.duration_hours', 30);

        $this->assertDatabaseHas('activity_logs', ['action' => 'courses.created']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'courses.updated']);
    }

    public function test_nested_chapters_ordering_and_protected_course_deletion(): void
    {
        $ctx = $this->seedContext();

        $courseRes = $this->withToken($ctx['adminToken'])->postJson('/api/v1/admin/courses', [
            'level_id' => $ctx['l1']->id,
            'category_id' => $ctx['cat']->id,
            'title' => 'Comptabilité Générale I',
            'status' => Course::STATUS_PUBLISHED,
        ])->assertCreated();

        $courseId = $courseRes->json('data.id');
        $courseSlug = $courseRes->json('data.slug');

        // Ajout de 2 chapitres publiés hors ordre + 1 brouillon
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/courses/{$courseId}/chapters", [
            'title' => 'Le Bilan',
            'content_html' => '<p>Actif = Passif</p>',
            'position' => 2,
            'status' => 'published',
        ])->assertCreated();

        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/courses/{$courseId}/chapters", [
            'title' => 'Généralités',
            'content_html' => '<p>Principes OHADA</p>',
            'position' => 1,
            'status' => 'published',
        ])->assertCreated();

        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/courses/{$courseId}/chapters", [
            'title' => 'Chapitre brouillon',
            'position' => 3,
            'status' => 'draft',
        ])->assertCreated();

        // Lecture publique : uniquement les 2 publiés, triés par position (1 puis 2)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/courses/{$courseSlug}/chapters")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.title', 'Généralités')
            ->assertJsonPath('data.1.title', 'Le Bilan');

        // Détail public du cours inclut les chapitres publiés ordonnés
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/courses/{$courseSlug}")
            ->assertOk()
            ->assertJsonCount(2, 'data.chapters');

        // Suppression interdite pour un éditeur (pas de permission courses.delete)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/courses/{$courseId}")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        // Suppression protégée : 409 tant que le cours a des chapitres sans force=1
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/courses/{$courseId}")
            ->assertStatus(409)
            ->assertJsonPath('error.code', 'COURSE_HAS_CHAPTERS')
            ->assertJsonPath('error.chapters_count', 3);

        // Suppression confirmée avec force=1 -> archivé + soft-deleted + journalisé
        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/courses/{$courseId}?force=1")
            ->assertOk()
            ->assertJsonPath('data.deleted', true)
            ->assertJsonPath('data.archived', true);

        $this->assertSoftDeleted('courses', ['id' => $courseId]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'courses.deleted']);
    }
}
