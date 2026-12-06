<?php

namespace Tests\Feature\Api\V1;

use App\Models\Course;
use App\Models\Level;
use App\Models\Media;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaManagementTest extends TestCase
{
    use RefreshDatabase;

    private function seedActorsAndCourse(): array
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

        $course = Course::create([
            'level_id' => $level->id,
            'slug' => 'compta-1',
            'title' => 'Comptabilité Générale I',
            'status' => Course::STATUS_PUBLISHED,
        ]);

        $editeur = User::factory()->create();
        $editeur->role = Role::EDITEUR;
        $editeur->save();
        $editeur->roles()->attach(Role::where('slug', Role::EDITEUR)->firstOrFail()->id);

        $utilisateur = User::factory()->create();
        $utilisateur->role = Role::UTILISATEUR;
        $utilisateur->save();
        $utilisateur->roles()->attach(Role::where('slug', Role::UTILISATEUR)->firstOrFail()->id);

        return [
            'course' => $course,
            'editeurToken' => $editeur->createToken('editeur-media', $editeur->abilitiesForRole())->plainTextToken,
            'userToken' => $utilisateur->createToken('user-media', $utilisateur->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_upload_security_rejects_executables_double_extensions_and_oversized_images(): void
    {
        Storage::fake('local');
        config(['filesystems.default' => 'local', 'filesystems.media_disk' => 'local']);

        $ctx = $this->seedActorsAndCourse();

        // Utilisateur simple refusé -> 403
        $this->withToken($ctx['userToken'])->postJson('/api/v1/admin/media', [
            'file' => UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf'),
        ])->assertForbidden();

        $this->flushHeaders();
        $this->app['auth']->forgetGuards();

        // Exécutable .php refusé -> 422
        $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/media', [
            'file' => UploadedFile::fake()->create('malware.php', 10, 'application/x-php'),
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');

        // Double extension suspecte shell.php.png refusée -> 422
        $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/media', [
            'file' => UploadedFile::fake()->create('shell.php.png', 100, 'image/png'),
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');

        // Image > 5 Mo refusée -> 422
        $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/media', [
            'file' => UploadedFile::fake()->create('huge.png', 6000, 'image/png'),
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');
    }

    public function test_centralized_media_upload_safe_naming_signed_private_url_attach_and_protected_delete(): void
    {
        Storage::fake('local');
        config(['filesystems.default' => 'local', 'filesystems.media_disk' => 'local']);

        $ctx = $this->seedActorsAndCourse();

        // 1. Upload PDF privé avec nom de fichier client malveillant (path traversal)
        $pdf = UploadedFile::fake()->create('../../secret rapport 2026.pdf', 300, 'application/pdf');
        $upload = $this->withToken($ctx['editeurToken'])->postJson('/api/v1/admin/media', [
            'file' => $pdf,
            'visibility' => 'private',
        ])->assertCreated();

        $mediaId = $upload->json('data.id');
        $signedUrl = $upload->json('data.url');
        $media = Media::findOrFail($mediaId);

        // Nom physique UUID sécurisé (jamais le nom client) + nom d'affichage nettoyé
        $this->assertStringNotContainsString('..', $media->path);
        $this->assertStringNotContainsString('secret rapport', $media->path);
        $this->assertStringEndsWith('.pdf', $media->path);
        $this->assertStringNotContainsString('..', $media->original_name);
        Storage::disk('local')->assertExists($media->path);

        // 2. Fichier privé : accès direct anonyme refusé (403), mais URL signée temporaire acceptée (200)
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/media/{$mediaId}")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'PRIVATE_MEDIA');

        $this->get($signedUrl)
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        // 3. Associer le média au cours
        $this->withToken($ctx['editeurToken'])->patchJson("/api/v1/admin/media/{$mediaId}/attach", [
            'resource_type' => 'course',
            'resource_id' => $ctx['course']->id,
        ])
            ->assertOk()
            ->assertJsonPath('data.resource_type', 'course')
            ->assertJsonPath('data.resource_id', $ctx['course']->id);

        // Liste admin filtrée par kind=pdf & resource_type=course
        $this->withToken($ctx['editeurToken'])->getJson('/api/v1/admin/media?kind=pdf&resource_type=course')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // 4. Suppression protégée : 409 MEDIA_IN_USE tant qu'associé sans force=1
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/media/{$mediaId}")
            ->assertStatus(409)
            ->assertJsonPath('error.code', 'MEDIA_IN_USE');

        // 5. Suppression confirmée avec force=1 -> fichier physique supprimé + soft-deleted + audit
        $this->withToken($ctx['editeurToken'])->deleteJson("/api/v1/admin/media/{$mediaId}?force=1")
            ->assertOk()
            ->assertJsonPath('data.deleted', true);

        Storage::disk('local')->assertMissing($media->path);
        $this->assertSoftDeleted('media', ['id' => $mediaId]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'media.uploaded']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'media.attached']);
        $this->assertDatabaseHas('activity_logs', ['action' => 'media.deleted']);
    }
}
