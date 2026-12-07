<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentProgressTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_save_and_retrieve_cloud_progress_isolated_per_user(): void
    {
        $studentA = User::factory()->create(['role' => 'student']);
        $studentB = User::factory()->create(['role' => 'student']);

        $tokenA = $studentA->createToken('test-a')->plainTextToken;
        $tokenB = $studentB->createToken('test-b')->plainTextToken;

        // Non authentifié -> 401
        $this->getJson('/api/v1/student/progress')->assertUnauthorized();

        // Niveau invalide -> 422
        $this->withToken($tokenA)
            ->putJson('/api/v1/student/progress/l9', ['payload' => ['read' => ['ch1']]])
            ->assertStatus(422);

        // Sauvegarde L1 pour étudiant A
        $this->withToken($tokenA)
            ->putJson('/api/v1/student/progress/l1', [
                'payload' => [
                    'read' => ['generalites', 'bilan'],
                    'best' => ['pct' => 85, 'score' => 17, 'total' => 20],
                    'notes' => ['bilan' => 'Actif = Passif'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.level_id', 'l1')
            ->assertJsonPath('data.payload.best.pct', 85);

        // Lecture pour étudiant A
        $this->withToken($tokenA)
            ->getJson('/api/v1/student/progress')
            ->assertOk()
            ->assertJsonPath('data.l1.payload.notes.bilan', 'Actif = Passif');

        // Isolation : étudiant B ne voit pas la progression de A
        $this->flushHeaders();
        $this->app['auth']->forgetGuards();
        $this->withToken($tokenB)
            ->getJson('/api/v1/student/progress')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }
}
