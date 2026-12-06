<?php

namespace Tests\Feature\Api\V1;

use App\Models\Category;
use App\Models\GlossaryTerm;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GlossaryCrudTest extends TestCase
{
    use RefreshDatabase;

    private function seedActorsAndCategory(): array
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $cat = Category::create([
            'slug' => 'etats-financiers',
            'name' => 'États financiers',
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

        $user = User::factory()->create();
        $user->role = Role::UTILISATEUR;
        $user->save();
        $user->roles()->attach(Role::where('slug', Role::UTILISATEUR)->firstOrFail()->id);

        return [
            'cat' => $cat,
            'adminToken' => $admin->createToken('admin-gl', $admin->abilitiesForRole())->plainTextToken,
            'editeurToken' => $editeur->createToken('editeur-gl', $editeur->abilitiesForRole())->plainTextToken,
            'userToken' => $user->createToken('user-gl', $user->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_glossary_alphabetical_search_pagination_publish_and_permissions(): void
    {
        $ctx = $this->seedActorsAndCategory();

        // 1. Utilisateur simple refusé en admin (403)
        $this->withToken($ctx['userToken'])->postJson('/api/v1/admin/glossary-terms', [
            'term' => 'Actif',
            'definition' => 'Emplois de valeurs.',
        ])->assertForbidden();

        // 2. Créer 3 termes publiés hors ordre alphabétique + 1 brouillon
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();

        $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/glossary-terms', [
            'level_id' => 'l1',
            'category_id' => $ctx['cat']->id,
            'term' => 'Crédit',
            'account_ref' => '401',
            'definition' => 'Partie droite d\'un compte traduisant une ressource.',
            'example' => 'Crédit du compte 401 Fournisseurs lors d\'un achat à crédit.',
            'status' => GlossaryTerm::STATUS_PUBLISHED,
        ])->assertCreated();

        $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/glossary-terms', [
            'level_id' => 'l1',
            'category_id' => $ctx['cat']->id,
            'term' => 'Actif',
            'account_ref' => '2 / 3 / 4 / 5',
            'definition' => 'Ensemble des emplois économiques de l\'entité.',
            'example' => 'Terrain (22), Marchandises (31), Banque (521).',
            'status' => GlossaryTerm::STATUS_PUBLISHED,
        ])->assertCreated();

        $bilanRes = $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/glossary-terms', [
            'level_id' => 'l1',
            'category_id' => $ctx['cat']->id,
            'term' => 'Bilan',
            'definition' => 'Photographie du patrimoine à une date donnée.',
            'example' => 'Bilan d\'ouverture au 01/01/N.',
            'status' => GlossaryTerm::STATUS_PUBLISHED,
        ])->assertCreated();

        $draftRes = $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/glossary-terms', [
            'level_id' => 'l1',
            'term' => 'Amortissement',
            'definition' => 'Constatation comptable de la dépréciation irréversible.',
            'status' => GlossaryTerm::STATUS_DRAFT,
        ])->assertCreated();

        $bilanId = $bilanRes->json('data.id');
        $draftId = $draftRes->json('data.id');

        // 3. Consultation publique : uniquement les 3 publiés, triés alphabétiquement (Actif, Bilan, Crédit)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/glossary')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.term', 'Actif')
            ->assertJsonPath('data.1.term', 'Bilan')
            ->assertJsonPath('data.2.term', 'Crédit');

        // Brouillon -> 404 en public
        $this->getJson("/api/v1/glossary-terms/{$draftId}")->assertNotFound();

        // 4. Recherche par terme, filtre par initiale, catégorie et pagination
        $this->getJson('/api/v1/glossary?q=Fournisseurs')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.term', 'Crédit');

        $this->getJson('/api/v1/glossary?letter=B&category=etats-financiers')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.term', 'Bilan');

        $this->getJson('/api/v1/glossary?per_page=2&page=1')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 3);

        // 5. Modification partielle + publication du brouillon par éditeur
        $this->withToken($ctx['editeurToken'])->patchJson("/api/v1/admin/glossary-terms/{$bilanId}", [
            'example' => 'Bilan de clôture au 31/12/N (Total Actif = Total Passif).',
        ])->assertOk()->assertJsonPath('data.example', 'Bilan de clôture au 31/12/N (Total Actif = Total Passif).');

        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/glossary-terms/{$draftId}/publish", [
            'published' => true,
        ])->assertOk()->assertJsonPath('data.status', 'published');

        // 6. Suppression refusée à l'éditeur (403), autorisée à admin_contenu
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/glossary-terms/{$draftId}")
            ->assertForbidden();

        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/glossary-terms/{$draftId}")
            ->assertOk()
            ->assertJsonPath('data.archived', true);

        $this->assertSoftDeleted('glossary_terms', ['id' => $draftId]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'glossary.published']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'glossary.deleted']);
    }
}
