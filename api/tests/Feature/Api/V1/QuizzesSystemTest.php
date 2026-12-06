<?php

namespace Tests\Feature\Api\V1;

use App\Models\Quiz;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizzesSystemTest extends TestCase
{
    use RefreshDatabase;

    private function seedActors(): array
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        $admin = User::factory()->create();
        $admin->role = Role::ADMIN_CONTENU;
        $admin->save();
        $admin->roles()->attach(Role::where('slug', Role::ADMIN_CONTENU)->firstOrFail()->id);

        $editeur = User::factory()->create();
        $editeur->role = Role::EDITEUR;
        $editeur->save();
        $editeur->roles()->attach(Role::where('slug', Role::EDITEUR)->firstOrFail()->id);

        return [
            'adminToken' => $admin->createToken('admin-qz', $admin->abilitiesForRole())->plainTextToken,
            'editeurToken' => $editeur->createToken('editeur-qz', $editeur->abilitiesForRole())->plainTextToken,
        ];
    }

    public function test_complete_quiz_lifecycle_reorder_publish_hide_answers_and_server_evaluation(): void
    {
        $actors = $this->seedActors();

        // 1. Créer un quiz en brouillon
        $quizRes = $this->withToken($actors['adminToken'])->postJson('/api/v1/admin/quizzes', [
            'title' => 'Quiz Maîtrise TVA & Bilan',
            'description' => 'Évaluation SYSCOHADA 1re année',
            'duration_minutes' => 15,
            'passing_score' => 60,
            'status' => Quiz::STATUS_DRAFT,
        ])->assertCreated();

        $quizId = $quizRes->json('data.id');
        $quizSlug = $quizRes->json('data.slug');

        // Brouillon invisible côté public
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/quizzes/{$quizSlug}")->assertNotFound();

        // 2. Validation métier : rejette une question sans bonne réponse (422)
        $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/questions", [
            'type' => 'mcq',
            'prompt' => 'Question invalide sans bonne réponse ?',
            'answers' => [
                ['label' => 'Choix A', 'is_correct' => false],
                ['label' => 'Choix B', 'is_correct' => false],
            ],
        ])->assertUnprocessable()->assertJsonPath('error.code', 'VALIDATION_ERROR');

        // 3. Ajouter 3 questions (mcq, true_false, calc)
        $q1 = $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/questions", [
            'type' => 'mcq',
            'prompt' => 'Quel est le taux normal de TVA au Bénin ?',
            'explanation' => 'Le taux normal au Bénin est de 18 %.',
            'points' => 2,
            'answers' => [
                ['label' => '10 %', 'is_correct' => false],
                ['label' => '18 %', 'is_correct' => true],
                ['label' => '20 %', 'is_correct' => false],
            ],
        ])->assertCreated();

        $q2 = $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/questions", [
            'type' => 'true_false',
            'prompt' => 'Total Actif est toujours égal à Total Passif.',
            'explanation' => 'Équilibre fondamental du bilan.',
            'points' => 1,
            'answers' => [
                ['label' => 'Vrai', 'is_correct' => true],
                ['label' => 'Faux', 'is_correct' => false],
            ],
        ])->assertCreated();

        $q3 = $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/questions", [
            'type' => 'calc',
            'prompt' => 'TVA 18 % sur 100 000 F CFA HT ?',
            'explanation' => '100 000 × 0,18 = 18 000.',
            'points' => 2,
            'answers' => [
                ['label' => '18000', 'is_correct' => true],
            ],
        ])->assertCreated();

        $q1Id = $q1->json('data.id');
        $q2Id = $q2->json('data.id');
        $q3Id = $q3->json('data.id');

        // 4. Réordonner les questions : q3, q1, q2
        $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/questions/reorder", [
            'order' => [$q3Id, $q1Id, $q2Id],
        ])
            ->assertOk()
            ->assertJsonPath('data.0.id', $q3Id)
            ->assertJsonPath('data.1.id', $q1Id)
            ->assertJsonPath('data.2.id', $q2Id);

        // 5. Publier le quiz
        $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/publish", [
            'published' => true,
        ])->assertOk()->assertJsonPath('data.status', 'published');

        // 6. Lecture publique : questions ordonnées SANS is_correct ni explanation
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $publicQuiz = $this->getJson("/api/v1/quizzes/{$quizSlug}")
            ->assertOk()
            ->assertJsonCount(3, 'data.questions')
            ->assertJsonPath('data.questions.0.id', $q3Id);

        $firstAnswer = $publicQuiz->json('data.questions.1.answers.0');
        $this->assertArrayNotHasKey('is_correct', $firstAnswer);
        $this->assertArrayNotHasKey('explanation', $publicQuiz->json('data.questions.1'));

        // Récupérer l'ID de la bonne réponse de q1 (18 %) et q2 (Vrai)
        $q1RightId = collect($q1->json('data.answers'))->firstWhere('label', '18 %')['id'];
        $q2WrongId = collect($q2->json('data.answers'))->firstWhere('label', 'Faux')['id'];

        // 7. Soumission publique et calcul côté serveur : q1 juste (2 pts), q2 faux (0 pt), q3 juste avec espace "18 000" (2 pts) -> 4/5 = 80% >= 60%
        $submit = $this->postJson("/api/v1/quizzes/{$quizSlug}/submit", [
            'answers' => [
                ['question_id' => $q1Id, 'answer_id' => $q1RightId],
                ['question_id' => $q2Id, 'answer_id' => $q2WrongId],
                ['question_id' => $q3Id, 'text' => '18 000'],
            ],
        ]);

        $submit->assertOk()
            ->assertJsonPath('data.score', 4)
            ->assertJsonPath('data.max_score', 5)
            ->assertJsonPath('data.percentage', 80)
            ->assertJsonPath('data.passed', true);

        // 8. Permissions : éditeur ne peut pas supprimer une question ou le quiz (403)
        $this->withToken($actors['editeurToken'])->deleteJson("/api/v1/admin/quizzes/{$quizId}/questions/{$q2Id}")
            ->assertForbidden();

        // 9. Dépublier le quiz -> redevient 404 en public
        $this->withToken($actors['editeurToken'])->postJson("/api/v1/admin/quizzes/{$quizId}/publish", [
            'published' => false,
        ])->assertOk()->assertJsonPath('data.status', 'draft');

        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/quizzes/{$quizSlug}")->assertNotFound();

        // 10. Suppression par admin_contenu (question puis quiz)
        $this->withToken($actors['adminToken'])->deleteJson("/api/v1/admin/quizzes/{$quizId}/questions/{$q2Id}")
            ->assertOk();
        $this->withToken($actors['adminToken'])->deleteJson("/api/v1/admin/quizzes/{$quizId}")
            ->assertOk();

        $this->assertSoftDeleted('quizzes', ['id' => $quizId]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'quizzes.questions_reordered']);
    }
}
