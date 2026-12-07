<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

/**
 * Seeder contrôlé et idempotent : délègue l'import à la commande Artisan
 * compta:import-legacy (sauvegarde préalable, détection de doublons,
 * aucune suppression silencieuse, rapport et validation post-import).
 */
class LegacyContentSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(TaxonomySeeder::class);

        $exportFile = storage_path('app/migration/legacy-export.json');
        if (! File::exists($exportFile)) {
            $this->command?->warn("Export legacy introuvable ({$exportFile}). Exécutez d'abord : node scripts/export-legacy-data.mjs");

            return;
        }

        Artisan::call('compta:import-legacy', [
            'file' => $exportFile,
        ]);

        if ($this->command) {
            $this->command->line(Artisan::output());
        }
    }
}
