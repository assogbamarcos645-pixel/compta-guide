<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Les 24 permissions officielles de Compta Guide.
     *
     * @var array<string, array{name: string, group: string}>
     */
    public const PERMISSIONS = [
        'courses.view' => ['name' => 'Consulter les cours et chapitres', 'group' => 'courses'],
        'courses.create' => ['name' => 'Créer des cours et chapitres', 'group' => 'courses'],
        'courses.update' => ['name' => 'Modifier des cours et chapitres', 'group' => 'courses'],
        'courses.delete' => ['name' => 'Supprimer des cours et chapitres', 'group' => 'courses'],

        'exercises.view' => ['name' => 'Consulter les exercices', 'group' => 'exercises'],
        'exercises.create' => ['name' => 'Créer des exercices', 'group' => 'exercises'],
        'exercises.update' => ['name' => 'Modifier des exercices', 'group' => 'exercises'],
        'exercises.delete' => ['name' => 'Supprimer des exercices', 'group' => 'exercises'],

        'quizzes.view' => ['name' => 'Consulter les quiz et questions', 'group' => 'quizzes'],
        'quizzes.create' => ['name' => 'Créer des quiz et questions', 'group' => 'quizzes'],
        'quizzes.update' => ['name' => 'Modifier des quiz et questions', 'group' => 'quizzes'],
        'quizzes.delete' => ['name' => 'Supprimer des quiz et questions', 'group' => 'quizzes'],

        'fiches.view' => ['name' => 'Consulter les fiches de synthèse', 'group' => 'fiches'],
        'fiches.create' => ['name' => 'Créer des fiches de synthèse', 'group' => 'fiches'],
        'fiches.update' => ['name' => 'Modifier des fiches de synthèse', 'group' => 'fiches'],
        'fiches.delete' => ['name' => 'Supprimer des fiches de synthèse', 'group' => 'fiches'],

        'glossaire.view' => ['name' => 'Consulter le glossaire', 'group' => 'glossaire'],
        'glossaire.create' => ['name' => 'Créer des termes du glossaire', 'group' => 'glossaire'],
        'glossaire.update' => ['name' => 'Modifier des termes du glossaire', 'group' => 'glossaire'],
        'glossaire.delete' => ['name' => 'Supprimer des termes du glossaire', 'group' => 'glossaire'],

        'media.manage' => ['name' => 'Gérer les médias (PDF, images)', 'group' => 'media'],
        'users.manage' => ['name' => 'Gérer les utilisateurs et rôles', 'group' => 'users'],
        'settings.manage' => ['name' => 'Gérer les paramètres de la plateforme', 'group' => 'settings'],
        'logs.view' => ['name' => 'Consulter les journaux d\'activité', 'group' => 'logs'],
    ];

    public function run(): void
    {
        $permissionIds = [];
        foreach (self::PERMISSIONS as $slug => $meta) {
            $perm = Permission::updateOrCreate(
                ['slug' => $slug],
                ['name' => $meta['name'], 'group' => $meta['group']],
            );
            $permissionIds[$slug] = $perm->id;
        }

        $rolesMatrix = [
            Role::SUPER_ADMIN => [
                'name' => 'Super Administrateur',
                'description' => 'Accès total à la plateforme, aux contenus, aux utilisateurs, aux paramètres et aux journaux.',
                'permissions' => array_keys(self::PERMISSIONS),
            ],
            Role::ADMIN_CONTENU => [
                'name' => 'Administrateur Contenu',
                'description' => 'Gestion complète des contenus pédagogiques, médias et consultation des journaux.',
                'permissions' => [
                    'courses.view', 'courses.create', 'courses.update', 'courses.delete',
                    'exercises.view', 'exercises.create', 'exercises.update', 'exercises.delete',
                    'quizzes.view', 'quizzes.create', 'quizzes.update', 'quizzes.delete',
                    'fiches.view', 'fiches.create', 'fiches.update', 'fiches.delete',
                    'glossaire.view', 'glossaire.create', 'glossaire.update', 'glossaire.delete',
                    'media.manage', 'logs.view',
                ],
            ],
            Role::EDITEUR => [
                'name' => 'Éditeur',
                'description' => 'Création et modification des contenus pédagogiques et médias, sans suppression définitive.',
                'permissions' => [
                    'courses.view', 'courses.create', 'courses.update',
                    'exercises.view', 'exercises.create', 'exercises.update',
                    'quizzes.view', 'quizzes.create', 'quizzes.update',
                    'fiches.view', 'fiches.create', 'fiches.update',
                    'glossaire.view', 'glossaire.create', 'glossaire.update',
                    'media.manage',
                ],
            ],
            Role::UTILISATEUR => [
                'name' => 'Utilisateur',
                'description' => 'Accès en lecture aux contenus publiés et suivi de la progression personnelle.',
                'permissions' => [
                    'courses.view', 'exercises.view', 'quizzes.view', 'fiches.view', 'glossaire.view',
                ],
            ],
        ];

        foreach ($rolesMatrix as $slug => $cfg) {
            $role = Role::updateOrCreate(
                ['slug' => $slug],
                ['name' => $cfg['name'], 'description' => $cfg['description']],
            );

            $ids = array_values(array_map(
                static fn (string $permSlug): int => $permissionIds[$permSlug],
                $cfg['permissions'],
            ));

            $role->permissions()->sync($ids);
        }
    }
}
