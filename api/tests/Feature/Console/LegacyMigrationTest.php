<?php

namespace Tests\Feature\Console;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\GlossaryTerm;
use App\Models\QuizQuestion;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class LegacyMigrationTest extends TestCase
{
    use RefreshDatabase;

    private string $fixturePath;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(TaxonomySeeder::class);

        $dir = storage_path('app/migration/test-fixtures');
        File::ensureDirectoryExists($dir);
        $this->fixturePath = $dir.'/sample-export.json';

        File::put($this->fixturePath, json_encode([
            'schema_version' => 1,
            'courses' => [
                ['level_code' => 'l1', 'slug' => 'cours-l1-test', 'title' => 'Cours L1 Test', 'summary' => 'Résumé', 'position' => 1, 'status' => 'published'],
                ['level_code' => 'l1', 'slug' => 'cours-l1-test', 'title' => 'Cours L1 Doublon', 'position' => 2],
                ['level_code' => 'unknown', 'slug' => 'cours-invalide', 'title' => 'Cours Invalide'],
            ],
            'chapters' => [
                ['level_id' => 'l1', 'course_slug' => 'cours-l1-test', 'slug' => 'ch-1', 'position' => 1, 'title' => 'Chapitre 1', 'content_html' => '<p>OK</p><script>alert(1)</script>', 'recap' => ['Point 1']],
                ['level_id' => 'l1', 'course_slug' => 'cours-l1-test', 'slug' => '', 'title' => 'Sans slug'],
            ],
            'exercises' => [
                ['level_id' => 'l1', 'course_slug' => 'cours-l1-test', 'slug' => 'ex-1', 'chapter_slug' => 'ch-1', 'type' => 'journal', 'title' => 'Exercice 1', 'context' => 'Contexte'],
            ],
            'quiz_questions' => [
                ['level_id' => 'l1', 'chapter_slug' => 'ch-1', 'question' => 'Quel est le compte caisse ?', 'options' => ['571', '521'], 'answer_index' => 0, 'explanation' => 'Classe 5'],
                ['level_id' => 'l1', 'chapter_slug' => 'ch-1', 'question' => 'Question invalide', 'options' => ['Seule option']],
            ],
            'glossary_terms' => [
                ['level_id' => 'l1', 'term' => 'Actif', 'definition' => 'Emploi économique'],
                ['level_id' => 'l1', 'term' => 'Vide', 'definition' => ''],
            ],
        ], JSON_PRETTY_PRINT));
    }

    protected function tearDown(): void
    {
        File::deleteDirectory(storage_path('app/migration/test-fixtures'));
        File::deleteDirectory(storage_path('app/migration/backups'));
        File::deleteDirectory(storage_path('app/migration/reports'));
        parent::tearDown();
    }

    public function test_dry_run_does_not_write_to_database(): void
    {
        $this->artisan('compta:import-legacy', [
            'file' => $this->fixturePath,
            '--dry-run' => true,
        ])->assertSuccessful();

        $this->assertSame(0, Course::count());
        $this->assertSame(0, Chapter::count());
        $this->assertSame(0, Exercise::count());
        $this->assertSame(0, QuizQuestion::count());
        $this->assertSame(0, GlossaryTerm::count());
    }

    public function test_import_creates_backup_handles_duplicates_rejects_invalid_and_supports_rollback(): void
    {
        // Refus de --update-existing sans sauvegarde
        $this->artisan('compta:import-legacy', [
            'file' => $this->fixturePath,
            '--update-existing' => true,
            '--no-backup' => true,
        ])->assertFailed();

        // 1er import : crée backup, importe les valides, rejette les invalides, ignore le doublon intra-fichier
        $this->artisan('compta:import-legacy', [
            'file' => $this->fixturePath,
        ])->assertSuccessful();

        $this->assertSame(1, Course::count());
        $this->assertSame(1, Chapter::count());
        $this->assertSame(1, Exercise::count());
        $this->assertSame(1, QuizQuestion::count());
        $this->assertSame(1, GlossaryTerm::count());
        $this->assertStringNotContainsString('<script>', (string) Chapter::first()->content_html);

        // Vérifier qu'une sauvegarde et un rapport ont bien été générés
        $backups = glob(storage_path('app/migration/backups/backup-*.json')) ?: [];
        $reports = glob(storage_path('app/migration/reports/import-report-*.json')) ?: [];
        $this->assertNotEmpty($backups);
        $this->assertNotEmpty($reports);

        $latestReport = json_decode((string) File::get(end($reports)), true);
        $this->assertSame(1, $latestReport['imported']['courses']);
        $this->assertCount(1, $latestReport['skipped_duplicates']);
        $this->assertCount(4, $latestReport['rejected']);
        $this->assertTrue($latestReport['validation']['passed']);

        // 2e import identique : aucun écrasement silencieux, tout est signalé comme doublon
        $this->artisan('compta:import-legacy', [
            'file' => $this->fixturePath,
        ])->assertSuccessful();

        $this->assertSame(1, Course::count());
        $this->assertSame(1, Chapter::count());

        // Rollback vers la sauvegarde initiale (celle créée avant le 1er import -> 0 ligne)
        $firstBackup = $latestReport['backup_file'];
        $this->artisan('compta:rollback-legacy', [
            'backup_file' => $firstBackup,
            '--force' => true,
        ])->assertSuccessful();

        $this->assertSame(0, Course::count());
        $this->assertSame(0, Chapter::count());
        $this->assertSame(0, Exercise::count());
        $this->assertSame(0, QuizQuestion::count());
        $this->assertSame(0, GlossaryTerm::count());
    }
}
