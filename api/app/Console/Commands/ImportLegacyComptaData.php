<?php

namespace App\Console\Commands;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\GlossaryTerm;
use App\Models\Level;
use App\Models\QuizQuestion;
use App\Services\HtmlSanitizer;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportLegacyComptaData extends Command
{
    protected $signature = 'compta:import-legacy
        {file? : Chemin vers le fichier JSON exporté (par défaut storage/app/migration/legacy-export.json)}
        {--dry-run : Simule l\'import complet sans écrire en base de données}
        {--update-existing : Met à jour les doublons existants (exige une sauvegarde préalable)}
        {--no-backup : Désactive la sauvegarde préalable (interdit avec --update-existing)}';

    protected $description = 'Importe de manière contrôlée les données historiques de Compta Guide avec sauvegarde, détection de doublons, rapport et validation post-import.';

    public function __construct(
        private readonly HtmlSanitizer $sanitizer,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $updateExisting = (bool) $this->option('update-existing');
        $noBackup = (bool) $this->option('no-backup');

        if ($updateExisting && $noBackup && ! $dryRun) {
            $this->error('Sécurité : --update-existing est interdit avec --no-backup (procédure de rollback obligatoire).');

            return self::FAILURE;
        }

        $file = $this->argument('file') ?: storage_path('app/migration/legacy-export.json');
        if (! File::exists($file)) {
            $this->error("Fichier d'export introuvable : {$file}. Lancez d'abord : node scripts/export-legacy-data.mjs");

            return self::FAILURE;
        }

        $payload = json_decode((string) File::get($file), true);
        if (! is_array($payload)) {
            $this->error("Fichier JSON invalide : {$file}");

            return self::FAILURE;
        }

        $timestamp = now()->format('Ymd-His').'-'.Str::lower(Str::random(4));
        $backupPath = null;

        if (! $dryRun && ! $noBackup) {
            $backupPath = $this->createBackupSnapshot($timestamp);
            $this->info("Sauvegarde préalable créée : {$backupPath}");
        }

        $report = [
            'timestamp' => now()->toIso8601String(),
            'source_file' => $file,
            'dry_run' => $dryRun,
            'update_existing' => $updateExisting,
            'backup_file' => $backupPath,
            'imported' => ['courses' => 0, 'chapters' => 0, 'exercises' => 0, 'quiz_questions' => 0, 'glossary_terms' => 0],
            'updated' => ['courses' => 0, 'chapters' => 0, 'exercises' => 0, 'quiz_questions' => 0, 'glossary_terms' => 0],
            'skipped_duplicates' => [],
            'rejected' => [],
            'validation' => [],
        ];

        $levelsByCode = Level::query()->pluck('id', 'code')->all();
        $coursesBySlug = Course::withTrashed()->pluck('id', 'slug')->all();

        $runImport = function () use ($payload, $dryRun, $updateExisting, &$report, $levelsByCode, &$coursesBySlug): void {
            // 1. Cours
            $seenCourseSlugs = [];
            foreach ($payload['courses'] ?? [] as $idx => $row) {
                $slug = trim((string) ($row['slug'] ?? ''));
                $title = trim((string) ($row['title'] ?? ''));
                $levelCode = trim((string) ($row['level_code'] ?? ''));
                $levelId = $levelsByCode[$levelCode] ?? null;

                if ($slug === '' || $title === '' || ! $levelId) {
                    $report['rejected'][] = ['entity' => 'course', 'index' => $idx, 'key' => $slug ?: $title, 'reason' => 'Champs requis manquants (slug, title ou level_code inconnu).'];
                    continue;
                }

                if (isset($seenCourseSlugs[$slug])) {
                    $report['skipped_duplicates'][] = ['entity' => 'course', 'key' => $slug, 'reason' => 'Doublon dans le fichier source.'];
                    continue;
                }
                $seenCourseSlugs[$slug] = true;

                $existing = Course::withTrashed()->where('slug', $slug)->first();
                if ($existing) {
                    if (! $updateExisting) {
                        $report['skipped_duplicates'][] = ['entity' => 'course', 'key' => $slug, 'reason' => 'Cours déjà présent en base (non remplacé).'];
                        continue;
                    }
                    if (! $dryRun) {
                        $existing->update([
                            'title' => $title,
                            'summary' => (string) ($row['summary'] ?? ''),
                            'description' => (string) ($row['description'] ?? ''),
                            'position' => (int) ($row['position'] ?? 0),
                            'status' => (string) ($row['status'] ?? Course::STATUS_PUBLISHED),
                        ]);
                    }
                    $report['updated']['courses']++;
                    $coursesBySlug[$slug] = $existing->id;
                    continue;
                }

                if (! $dryRun) {
                    $created = Course::create([
                        'level_id' => $levelId,
                        'slug' => $slug,
                        'title' => $title,
                        'summary' => (string) ($row['summary'] ?? ''),
                        'description' => (string) ($row['description'] ?? ''),
                        'position' => (int) ($row['position'] ?? 0),
                        'status' => (string) ($row['status'] ?? Course::STATUS_PUBLISHED),
                        'published_at' => now(),
                    ]);
                    $coursesBySlug[$slug] = $created->id;
                }
                $report['imported']['courses']++;
            }

            // 2. Chapitres
            $seenChapterKeys = [];
            foreach ($payload['chapters'] ?? [] as $idx => $row) {
                $levelCode = trim((string) ($row['level_id'] ?? ''));
                $slug = trim((string) ($row['slug'] ?? ''));
                $title = trim((string) ($row['title'] ?? ''));
                if (! in_array($levelCode, Chapter::LEVELS, true) || $slug === '' || $title === '') {
                    $report['rejected'][] = ['entity' => 'chapter', 'index' => $idx, 'key' => $slug ?: $title, 'reason' => 'Champs requis invalides (level_id, slug ou title).'];
                    continue;
                }

                $dupKey = "{$levelCode}:{$slug}";
                if (isset($seenChapterKeys[$dupKey])) {
                    $report['skipped_duplicates'][] = ['entity' => 'chapter', 'key' => $dupKey, 'reason' => 'Doublon dans le fichier source.'];
                    continue;
                }
                $seenChapterKeys[$dupKey] = true;

                $existing = Chapter::withTrashed()->where('level_id', $levelCode)->where('slug', $slug)->first();
                $courseId = $coursesBySlug[(string) ($row['course_slug'] ?? '')] ?? null;

                if ($existing) {
                    if (! $updateExisting) {
                        $report['skipped_duplicates'][] = ['entity' => 'chapter', 'key' => $dupKey, 'reason' => 'Chapitre déjà présent en base (non remplacé).'];
                        continue;
                    }
                    if (! $dryRun) {
                        $existing->update([
                            'course_id' => $courseId ?? $existing->course_id,
                            'position' => (int) ($row['position'] ?? 0),
                            'title' => $title,
                            'summary' => (string) ($row['summary'] ?? ''),
                            'minutes' => max(1, (int) ($row['minutes'] ?? 10)),
                            'is_key' => (bool) ($row['is_key'] ?? false),
                            'content_html' => $this->sanitizer->clean((string) ($row['content_html'] ?? '')),
                            'recap' => is_array($row['recap'] ?? null) ? $row['recap'] : [],
                            'status' => 'published',
                            'published' => true,
                        ]);
                    }
                    $report['updated']['chapters']++;
                    continue;
                }

                if (! $dryRun) {
                    Chapter::create([
                        'level_id' => $levelCode,
                        'course_id' => $courseId,
                        'slug' => $slug,
                        'position' => (int) ($row['position'] ?? 0),
                        'title' => $title,
                        'summary' => (string) ($row['summary'] ?? ''),
                        'minutes' => max(1, (int) ($row['minutes'] ?? 10)),
                        'is_key' => (bool) ($row['is_key'] ?? false),
                        'content_html' => $this->sanitizer->clean((string) ($row['content_html'] ?? '')),
                        'recap' => is_array($row['recap'] ?? null) ? $row['recap'] : [],
                        'status' => 'published',
                        'published' => true,
                        'published_at' => now(),
                    ]);
                }
                $report['imported']['chapters']++;
            }

            // 3. Exercices
            $seenExKeys = [];
            foreach ($payload['exercises'] ?? [] as $idx => $row) {
                $levelCode = trim((string) ($row['level_id'] ?? ''));
                $slug = trim((string) ($row['slug'] ?? ''));
                $title = trim((string) ($row['title'] ?? ''));
                if (! in_array($levelCode, Chapter::LEVELS, true) || $slug === '' || $title === '') {
                    $report['rejected'][] = ['entity' => 'exercise', 'index' => $idx, 'key' => $slug ?: $title, 'reason' => 'Champs requis invalides (level_id, slug ou title).'];
                    continue;
                }

                $dupKey = "{$levelCode}:{$slug}";
                if (isset($seenExKeys[$dupKey])) {
                    $report['skipped_duplicates'][] = ['entity' => 'exercise', 'key' => $dupKey, 'reason' => 'Doublon dans le fichier source.'];
                    continue;
                }
                $seenExKeys[$dupKey] = true;

                $existing = Exercise::withTrashed()->where('level_id', $levelCode)->where('slug', $slug)->first();
                $courseId = $coursesBySlug[(string) ($row['course_slug'] ?? '')] ?? null;

                if ($existing) {
                    if (! $updateExisting) {
                        $report['skipped_duplicates'][] = ['entity' => 'exercise', 'key' => $dupKey, 'reason' => 'Exercice déjà présent en base (non remplacé).'];
                        continue;
                    }
                    if (! $dryRun) {
                        $existing->update([
                            'course_id' => $courseId ?? $existing->course_id,
                            'chapter_slug' => (string) ($row['chapter_slug'] ?? ''),
                            'type' => (string) ($row['type'] ?? 'journal'),
                            'difficulty' => (string) ($row['difficulty'] ?? 'Intermédiaire'),
                            'source' => (string) ($row['source'] ?? ''),
                            'title' => $title,
                            'context' => (string) ($row['context'] ?? ''),
                            'statement_html' => $this->sanitizer->clean((string) ($row['statement_html'] ?? '')),
                            'payload' => is_array($row['payload'] ?? null) ? $row['payload'] : [],
                            'position' => (int) ($row['position'] ?? 0),
                            'status' => 'published',
                            'published' => true,
                        ]);
                    }
                    $report['updated']['exercises']++;
                    continue;
                }

                if (! $dryRun) {
                    Exercise::create([
                        'level_id' => $levelCode,
                        'course_id' => $courseId,
                        'slug' => $slug,
                        'chapter_slug' => (string) ($row['chapter_slug'] ?? ''),
                        'type' => (string) ($row['type'] ?? 'journal'),
                        'difficulty' => (string) ($row['difficulty'] ?? 'Intermédiaire'),
                        'source' => (string) ($row['source'] ?? ''),
                        'title' => $title,
                        'context' => (string) ($row['context'] ?? ''),
                        'statement_html' => $this->sanitizer->clean((string) ($row['statement_html'] ?? '')),
                        'payload' => is_array($row['payload'] ?? null) ? $row['payload'] : [],
                        'position' => (int) ($row['position'] ?? 0),
                        'status' => 'published',
                        'published' => true,
                        'correction_public' => true,
                        'published_at' => now(),
                    ]);
                }
                $report['imported']['exercises']++;
            }

            // 4. Questions QCM
            $seenQKeys = [];
            foreach ($payload['quiz_questions'] ?? [] as $idx => $row) {
                $levelCode = trim((string) ($row['level_id'] ?? ''));
                $question = trim((string) ($row['question'] ?? ''));
                $options = $row['options'] ?? [];
                if (! in_array($levelCode, Chapter::LEVELS, true) || $question === '' || ! is_array($options) || count($options) < 2) {
                    $report['rejected'][] = ['entity' => 'quiz_question', 'index' => $idx, 'key' => Str::limit($question, 50), 'reason' => 'Question invalide (texte vide ou moins de 2 options).'];
                    continue;
                }

                $dupKey = $levelCode.':'.mb_strtolower($question);
                if (isset($seenQKeys[$dupKey])) {
                    $report['skipped_duplicates'][] = ['entity' => 'quiz_question', 'key' => Str::limit($question, 60), 'reason' => 'Doublon dans le fichier source.'];
                    continue;
                }
                $seenQKeys[$dupKey] = true;

                $existing = QuizQuestion::query()->where('level_id', $levelCode)->where('question', $question)->first();
                if ($existing) {
                    if (! $updateExisting) {
                        $report['skipped_duplicates'][] = ['entity' => 'quiz_question', 'key' => Str::limit($question, 60), 'reason' => 'Question déjà présente en base (non remplacée).'];
                        continue;
                    }
                    if (! $dryRun) {
                        $existing->update([
                            'chapter_slug' => (string) ($row['chapter_slug'] ?? ''),
                            'options' => $options,
                            'answer_index' => (int) ($row['answer_index'] ?? 0),
                            'explanation' => (string) ($row['explanation'] ?? ''),
                            'is_calc' => (bool) ($row['is_calc'] ?? false),
                            'published' => true,
                        ]);
                    }
                    $report['updated']['quiz_questions']++;
                    continue;
                }

                if (! $dryRun) {
                    QuizQuestion::create([
                        'level_id' => $levelCode,
                        'chapter_slug' => (string) ($row['chapter_slug'] ?? ''),
                        'question' => $question,
                        'options' => $options,
                        'answer_index' => (int) ($row['answer_index'] ?? 0),
                        'explanation' => (string) ($row['explanation'] ?? ''),
                        'is_calc' => (bool) ($row['is_calc'] ?? false),
                        'published' => true,
                    ]);
                }
                $report['imported']['quiz_questions']++;
            }

            // 5. Glossaire
            $seenGlossaryKeys = [];
            foreach ($payload['glossary_terms'] ?? [] as $idx => $row) {
                $levelCode = trim((string) ($row['level_id'] ?? ''));
                $term = trim((string) ($row['term'] ?? ''));
                $def = trim((string) ($row['definition'] ?? ''));
                if (! in_array($levelCode, Chapter::LEVELS, true) || $term === '' || $def === '') {
                    $report['rejected'][] = ['entity' => 'glossary_term', 'index' => $idx, 'key' => $term ?: "#{$idx}", 'reason' => 'Terme ou définition manquant.'];
                    continue;
                }

                $dupKey = $levelCode.':'.mb_strtolower($term);
                if (isset($seenGlossaryKeys[$dupKey])) {
                    $report['skipped_duplicates'][] = ['entity' => 'glossary_term', 'key' => $dupKey, 'reason' => 'Doublon dans le fichier source.'];
                    continue;
                }
                $seenGlossaryKeys[$dupKey] = true;

                $existing = GlossaryTerm::withTrashed()->where('level_id', $levelCode)->where('term', $term)->first();
                if ($existing) {
                    if (! $updateExisting) {
                        $report['skipped_duplicates'][] = ['entity' => 'glossary_term', 'key' => $dupKey, 'reason' => 'Terme déjà présent en base (non remplacé).'];
                        continue;
                    }
                    if (! $dryRun) {
                        $existing->update([
                            'definition' => $def,
                            'example' => (string) ($row['example'] ?? ''),
                            'account_ref' => (string) ($row['account_ref'] ?? ''),
                            'status' => 'published',
                            'published' => true,
                        ]);
                    }
                    $report['updated']['glossary_terms']++;
                    continue;
                }

                if (! $dryRun) {
                    GlossaryTerm::create([
                        'level_id' => $levelCode,
                        'term' => $term,
                        'slug' => Str::slug($levelCode.'-'.$term),
                        'definition' => $def,
                        'example' => (string) ($row['example'] ?? ''),
                        'account_ref' => (string) ($row['account_ref'] ?? ''),
                        'status' => 'published',
                        'published' => true,
                    ]);
                }
                $report['imported']['glossary_terms']++;
            }
        };

        if ($dryRun) {
            $runImport();
        } else {
            DB::transaction($runImport);
        }

        // Validation post-import
        $report['validation'] = [
            'courses_total' => Course::query()->count(),
            'chapters_total' => Chapter::query()->count(),
            'chapters_without_title' => Chapter::query()->where('title', '')->count(),
            'exercises_total' => Exercise::query()->count(),
            'quiz_questions_total' => QuizQuestion::query()->count(),
            'glossary_terms_total' => GlossaryTerm::query()->count(),
            'passed' => Chapter::query()->where('title', '')->count() === 0,
        ];

        $reportDir = storage_path('app/migration/reports');
        File::ensureDirectoryExists($reportDir);
        $reportPath = "{$reportDir}/import-report-{$timestamp}.json";
        File::put($reportPath, json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        $this->newLine();
        $this->info($dryRun ? '=== RAPPORT DE SIMULATION (DRY-RUN) ===' : '=== RAPPORT DE MIGRATION ===');
        $this->table(
            ['Entité', 'Importés', 'Mis à jour'],
            [
                ['Cours', $report['imported']['courses'], $report['updated']['courses']],
                ['Chapitres', $report['imported']['chapters'], $report['updated']['chapters']],
                ['Exercices', $report['imported']['exercises'], $report['updated']['exercises']],
                ['Questions QCM', $report['imported']['quiz_questions'], $report['updated']['quiz_questions']],
                ['Termes glossaire', $report['imported']['glossary_terms'], $report['updated']['glossary_terms']],
            ]
        );
        $this->line('Doublons ignorés : '.count($report['skipped_duplicates']));
        $this->line('Éléments rejetés : '.count($report['rejected']));
        $this->line('Validation post-import : '.($report['validation']['passed'] ? 'OK' : 'ECHEC'));
        $this->line("Rapport enregistré : {$reportPath}");

        return $report['validation']['passed'] ? self::SUCCESS : self::FAILURE;
    }

    private function createBackupSnapshot(string $timestamp): string
    {
        $dir = storage_path('app/migration/backups');
        File::ensureDirectoryExists($dir);

        $snapshot = [
            'created_at' => now()->toIso8601String(),
            'tables' => [
                'courses' => DB::table('courses')->get()->map(static fn ($r) => (array) $r)->all(),
                'chapters' => DB::table('chapters')->get()->map(static fn ($r) => (array) $r)->all(),
                'exercises' => DB::table('exercises')->get()->map(static fn ($r) => (array) $r)->all(),
                'quiz_questions' => DB::table('quiz_questions')->get()->map(static fn ($r) => (array) $r)->all(),
                'glossary_terms' => DB::table('glossary_terms')->get()->map(static fn ($r) => (array) $r)->all(),
            ],
        ];

        $path = "{$dir}/backup-{$timestamp}.json";
        File::put($path, json_encode($snapshot, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        return $path;
    }
}
