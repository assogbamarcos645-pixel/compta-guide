<?php

namespace Tests\Feature\Api\V1;

use App\Models\Category;
use App\Models\Fiche;
use App\Models\Level;
use App\Models\Media;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FichesAndMediaCrudTest extends TestCase
{
    use RefreshDatabase;

    private function seedActorsAndRefs(): array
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

        $cat = Category::create([
            'slug' => 'synthese',
            'name' => 'Fiches de synthèse',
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

        $utilisateur = User::factory()->create();
        $utilisateur->role = Role::UTILISATEUR;
        $utilisateur->save();
        $utilisateur->roles()->attach(Role::where('slug', Role::UTILISATEUR)->firstOrFail()->id);

        return [
            'level' => $level,
            'cat' => $cat,
            'adminToken' => $admin->createToken('admin-f', $admin->abilitiesForRole())->plainTextToken,
            'editeurToken' => $editeur->createToken('editeur-f', $editeur->abilitiesForRole())->plainTextToken,
            'userToken' => $utilisateur->createToken('user-f', $utilisateur->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_fiche_crud_pdf_upload_validation_download_and_permissions(): void
    {
        Storage::fake('local');
        config(['filesystems.default' => 'local', 'filesystems.media_disk' => 'local']);

        $ctx = $this->seedActorsAndRefs();

        // 1. Utilisateur simple interdit d'accéder aux routes admin fiches
        $this->withToken($ctx['userToken'])->postJson('/api/v1/admin/fiches', [
            'title' => 'Fiche interdite',
        ])->assertForbidden();

        // 2. Éditeur crée une fiche en brouillon
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $ficheRes = $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/fiches', [
            'level_id' => $ctx['level']->id,
            'category_id' => $ctx['cat']->id,
            'title' => 'Antisèche Bilan SYSCOHADA',
            'description' => 'Résumé complet Actif / Passif',
            'key_points' => ['Actif = Emplois', 'Passif = Ressources'],
            'status' => Fiche::STATUS_DRAFT,
        ])->assertCreated();

        $ficheId = $ficheRes->json('data.id');
        $ficheSlug = $ficheRes->json('data.slug');

        // 3. Validation fichier : rejette extension interdite (.php) -> 422
        $badFile = UploadedFile::fake()->create('exploit.php', 10, 'application/x-php');
        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/fiches/{$ficheId}/media", [
            'file' => $badFile,
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');

        // 4. Validation fichier : rejette fichier > 10 Mo -> 422
        $hugeFile = UploadedFile::fake()->create('trop-gros.pdf', 12000, 'application/pdf');
        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/fiches/{$ficheId}/media", [
            'file' => $hugeFile,
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');

        // 5. Upload PDF valide -> 201 + stocké sur le disque (pas en BDD binaire)
        $pdf = UploadedFile::fake()->create('antiseche-bilan.pdf', 250, 'application/pdf');
        $mediaRes = $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/fiches/{$ficheId}/media", [
            'file' => $pdf,
            'visibility' => 'private',
        ])->assertCreated();

        $mediaId = $mediaRes->json('data.id');
        $media = Media::findOrFail($mediaId);
        Storage::disk('local')->assertExists($media->path);

        // 6. Tant que brouillon : fiche et téléchargement bloqués côté public (404)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/fiches/{$ficheSlug}")->assertNotFound();
        $this->get("/api/v1/fiches/{$ficheSlug}/media/{$mediaId}")->assertNotFound();

        // 7. Publication de la fiche
        $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/fiches/{$ficheId}/publish", [
            'published' => true,
        ])->assertOk()->assertJsonPath('data.status', 'published');

        // 8. Lecture publique + respect de la visibilité privée du PDF (403 anonyme, 200 admin/premium)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/fiches?level=l1&category=synthese&q=Bilan')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonCount(1, 'data.0.media');

        $this->getJson("/api/v1/fiches/{$ficheSlug}/media/{$mediaId}")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'PRIVATE_MEDIA');

        $this->withToken($ctx['adminToken'])->get("/api/v1/fiches/{$ficheSlug}/media/{$mediaId}")
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');

        // Upload d'un PDF public : téléchargement anonyme autorisé (200)
        $publicPdf = UploadedFile::fake()->create('antiseche-publique.pdf', 120, 'application/pdf');
        $publicMediaId = $this->withToken($ctx['editeurToken'])->postJson("/api/v1/admin/fiches/{$ficheId}/media", [
            'file' => $publicPdf,
            'visibility' => 'public',
        ])->assertCreated()->json('data.id');

        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->get("/api/v1/fiches/{$ficheSlug}/media/{$publicMediaId}")
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');

        // 9. Suppression de la fiche refusée à l'éditeur (403)
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/fiches/{$ficheId}")
            ->assertForbidden();

        // 10. Suppression du média (fichier supprimé du disque) + archivage de la fiche par admin_contenu
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/fiches/{$ficheId}/media/{$mediaId}")
            ->assertOk();
        Storage::disk('local')->assertMissing($media->path);
        $this->assertSoftDeleted('media', ['id' => $mediaId]);

        $this->withToken($ctx['adminToken'])->deleteJson("/api/v1/admin/fiches/{$ficheId}")
            ->assertOk()
            ->assertJsonPath('data.archived', true);
        $this->assertSoftDeleted('fiches', ['id' => $ficheId]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'fiches.media_uploaded']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'fiches.media_deleted']);
    }
}
