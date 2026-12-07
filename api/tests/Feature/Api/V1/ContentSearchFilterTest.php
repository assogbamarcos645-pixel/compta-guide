<?php

namespace Tests\Feature\Api\V1;

use App\Models\Category;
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

class ContentSearchFilterTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);
    }

    public function test_consistent_search_filters_sorting_and_clean_pagination_links(): void
    {
        $l1 = Level::where('code', 'l1')->firstOrFail();
        $l2 = Level::where('code', 'l2')->firstOrFail();
        $cat = Category::firstOrFail();

        Course::create([
            'level_id' => $l1->id,
            'category_id' => $cat->id,
            'slug' => 'cours-beta',
            'title' => 'Beta Bilan SYSCOHADA',
            'position' => 2,
            'status' => Course::STATUS_PUBLISHED,
        ]);
        Course::create([
            'level_id' => $l1->id,
            'category_id' => $cat->id,
            'slug' => 'cours-alpha',
            'title' => 'Alpha Bilan SYSCOHADA',
            'position' => 1,
            'status' => Course::STATUS_PUBLISHED,
        ]);
        Course::create([
            'level_id' => $l1->id,
            'category_id' => $cat->id,
            'slug' => 'cours-draft',
            'title' => 'Brouillon Bilan',
            'position' => 3,
            'status' => Course::STATUS_DRAFT,
        ]);
        Course::create([
            'level_id' => $l2->id,
            'category_id' => $cat->id,
            'slug' => 'cours-l2',
            'title' => 'Gamma Bilan L2',
            'position' => 1,
            'status' => Course::STATUS_PUBLISHED,
        ]);

        // Public : filtré par level=l1, category, q=Bilan, sort=title, dir=desc, per_page=1
        // Ne doit JAMAIS exposer les brouillons et doit conserver les paramètres dans links.next
        $res = $this->getJson("/api/v1/courses?level=l1&category={$cat->slug}&q=Bilan&sort=title&dir=desc&per_page=1&status=draft");
        $res->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('data.0.slug', 'cours-beta');

        $nextLink = (string) $res->json('links.next');
        $this->assertStringContainsString('level=l1', $nextLink);
        $this->assertStringContainsString('q=Bilan', $nextLink);
        $this->assertStringContainsString('sort=title', $nextLink);
        $this->assertStringContainsString('dir=desc', $nextLink);
        $this->assertStringContainsString('per_page=1', $nextLink);

        // Quiz : supporte level (code), q, sort=title, dir=asc
        Quiz::create([
            'level_id' => $l1->id,
            'slug' => 'quiz-z',
            'title' => 'Quiz Z TVA',
            'status' => Quiz::STATUS_PUBLISHED,
        ]);
        Quiz::create([
            'level_id' => $l1->id,
            'slug' => 'quiz-a',
            'title' => 'Quiz A TVA',
            'status' => Quiz::STATUS_PUBLISHED,
        ]);

        $this->getJson('/api/v1/quizzes?level=l1&q=TVA&sort=title&dir=asc&per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.slug', 'quiz-a');

        // Fiches : supporte level, sort=title, dir=desc
        Fiche::create([
            'level_id' => $l1->id,
            'category_id' => $cat->id,
            'slug' => 'fiche-a',
            'title' => 'A Fiche Mémo',
            'status' => Fiche::STATUS_PUBLISHED,
            'position' => 1,
        ]);
        Fiche::create([
            'level_id' => $l1->id,
            'category_id' => $cat->id,
            'slug' => 'fiche-z',
            'title' => 'Z Fiche Mémo',
            'status' => Fiche::STATUS_PUBLISHED,
            'position' => 2,
        ]);

        $this->getJson('/api/v1/fiches?level=l1&sort=title&dir=desc&per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.slug', 'fiche-z');

        // Chapters & Exercises & Glossary : acceptent `level=l1` (code) uniformément
        Chapter::create([
            'level_id' => 'l1',
            'slug' => 'chap-tva',
            'title' => 'TVA Chapitre',
            'published' => true,
            'status' => 'published',
        ]);
        Exercise::create([
            'level_id' => 'l1',
            'category_id' => $cat->id,
            'slug' => 'exo-tva',
            'title' => 'TVA Exercice',
            'published' => true,
            'status' => 'published',
        ]);
        GlossaryTerm::create([
            'level_id' => 'l1',
            'category_id' => $cat->id,
            'term' => 'TVA Déductible',
            'definition' => 'Taxe récupérable sur achats.',
            'published' => true,
            'status' => 'published',
        ]);

        $this->getJson('/api/v1/chapters?level=l1&q=TVA')->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson("/api/v1/exercises?level=l1&category={$cat->slug}&q=TVA")->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson("/api/v1/glossary?level=l1&category={$cat->slug}&q=TVA&sort=term&dir=asc")->assertOk()->assertJsonPath('meta.total', 1);

        // Admin : filtre status=draft fonctionne uniquement sur /admin/*
        $admin = User::factory()->create(['role' => 'super_admin']);
        $token = $admin->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/admin/courses?level=l1&status=draft')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.slug', 'cours-draft');
    }
}
