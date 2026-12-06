<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Level;
use Illuminate\Database\Seeder;

class TaxonomySeeder extends Seeder
{
    public function run(): void
    {
        $levels = [
            ['code' => 'l1', 'slug' => 'premiere-annee', 'short_name' => '1re année', 'name' => 'Comptabilité Générale I', 'subtitle' => 'Initiation & opérations courantes', 'position' => 1, 'status' => Level::STATUS_PUBLISHED],
            ['code' => 'l2', 'slug' => 'deuxieme-annee', 'short_name' => '2e année', 'name' => 'Travaux d\'inventaire', 'subtitle' => 'Amortissements, provisions & régularisations', 'position' => 2, 'status' => Level::STATUS_PUBLISHED],
            ['code' => 'l3', 'slug' => 'troisieme-annee', 'short_name' => '3e année', 'name' => 'Comptabilité des sociétés', 'subtitle' => 'Constitution, affectation, capital & consolidation', 'position' => 3, 'status' => Level::STATUS_PUBLISHED],
        ];

        foreach ($levels as $lvl) {
            Level::updateOrCreate(['code' => $lvl['code']], $lvl);
        }

        $categories = [
            ['slug' => 'comptabilite-generale', 'name' => 'Comptabilité Générale', 'description' => 'Principes OHADA, bilan, partie double et opérations courantes.', 'position' => 1, 'status' => Category::STATUS_PUBLISHED],
            ['slug' => 'travaux-inventaire', 'name' => 'Travaux d\'inventaire', 'description' => 'Amortissements, dépréciations, provisions et clôture.', 'position' => 2, 'status' => Category::STATUS_PUBLISHED],
            ['slug' => 'comptabilite-societes', 'name' => 'Comptabilité des sociétés', 'description' => 'Constitution, affectation du résultat, augmentation de capital.', 'position' => 3, 'status' => Category::STATUS_PUBLISHED],
            ['slug' => 'fiscalite-tva', 'name' => 'Fiscalité & TVA', 'description' => 'Facturation, TVA Bénin 18 %, déclarations.', 'position' => 4, 'status' => Category::STATUS_PUBLISHED],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }
    }
}
