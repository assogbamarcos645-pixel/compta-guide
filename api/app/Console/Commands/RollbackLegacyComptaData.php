<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class RollbackLegacyComptaData extends Command
{
    protected $signature = 'compta:rollback-legacy
        {backup_file : Chemin vers le fichier backup-*.json généré avant migration}
        {--force : Exécute la restauration sans confirmation interactive}';

    protected $description = 'Restaure les tables pédagogiques à partir d\'une sauvegarde JSON créée avant migration.';

    private const RESTORE_ORDER = ['courses', 'chapters', 'exercises', 'quiz_questions', 'glossary_terms'];

    public function handle(): int
    {
        $file = (string) $this->argument('backup_file');
        if (! File::exists($file)) {
            $this->error("Fichier de sauvegarde introuvable : {$file}");

            return self::FAILURE;
        }

        $snapshot = json_decode((string) File::get($file), true);
        if (! is_array($snapshot) || ! isset($snapshot['tables']) || ! is_array($snapshot['tables'])) {
            $this->error('Format de sauvegarde invalide.');

            return self::FAILURE;
        }

        if (! $this->option('force') && ! $this->confirm("Restaurer l'état exact du snapshot {$file} ?")) {
            $this->warn('Rollback annulé.');

            return self::SUCCESS;
        }

        $restoredCounts = [];

        DB::transaction(function () use ($snapshot, &$restoredCounts): void {
            // Suppression dans l'ordre inverse des dépendances
            foreach (array_reverse(self::RESTORE_ORDER) as $table) {
                DB::table($table)->delete();
            }

            // Réinsertion exacte dans l'ordre des dépendances
            foreach (self::RESTORE_ORDER as $table) {
                $rows = $snapshot['tables'][$table] ?? [];
                foreach (array_chunk($rows, 100) as $chunk) {
                    if ($chunk !== []) {
                        DB::table($table)->insert($chunk);
                    }
                }
                $restoredCounts[$table] = count($rows);
            }
        });

        $this->info('Rollback terminé avec succès.');
        $this->table(
            ['Table', 'Lignes restaurées'],
            collect($restoredCounts)->map(static fn ($count, $table) => [$table, $count])->values()->all()
        );

        return self::SUCCESS;
    }
}
