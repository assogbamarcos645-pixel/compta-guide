<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'slug' => 'student',
                'name' => 'Étudiant',
                'description' => 'Accès lecture aux contenus publiés et suivi de sa progression personnelle.',
            ],
            [
                'slug' => 'teacher',
                'name' => 'Enseignant',
                'description' => 'Création et édition des contenus pédagogiques (cours, chapitres, exercices, quiz, fiches, glossaire).',
            ],
            [
                'slug' => 'admin',
                'name' => 'Administrateur',
                'description' => 'Administration complète de la plateforme, des utilisateurs, des rôles et des journaux d\'audit.',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['slug' => $role['slug']], $role);
        }
    }
}
