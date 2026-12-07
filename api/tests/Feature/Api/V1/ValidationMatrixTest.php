<?php

namespace Tests\Feature\Api\V1;

use App\Models\Level;
use App\Models\Quiz;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\TaxonomySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ValidationMatrixTest extends TestCase
{
    use RefreshDatabase;

    private string $adminToken;
    private Level $l1;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->seed(TaxonomySeeder::class);

        $admin = User::factory()->create(['role' => 'super_admin']);
        $this->adminToken = $admin->createToken('test')->plainTextToken;
        $this->l1 = Level::where('code', 'l1')->firstOrFail();
    }

    public function test_auth_register_validation(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => '',
            'email' => 'not-an-email',
            'password' => '123',
        ])->assertStatus(422)
            ->assertJsonPath('error.code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['error' => ['code', 'message', 'details' => ['name', 'email', 'password']]]);
    }

    public function test_course_and_chapter_validation_rules(): void
    {
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/courses', [
                'title' => '',
                'level_id' => '00000000-0000-0000-0000-000000000000',
                'status' => 'invalid_status',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['title', 'level_id', 'status']]]);

        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/chapters', [
                'level_id' => 'l99',
                'title' => '',
                'minutes' => -5,
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['level_id', 'title']]]);
    }

    public function test_exercise_quiz_question_fiche_and_glossary_validation_rules(): void
    {
        // Exercice invalide
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/exercises', [
                'level_id' => 'invalid',
                'title' => '',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['level_id', 'title']]]);

        // Quiz invalide
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/quizzes', [
                'title' => '',
                'passing_score' => 150,
                'duration_minutes' => 0,
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['title', 'passing_score', 'duration_minutes']]]);

        // Question de quiz invalide
        $quiz = Quiz::create([
            'level_id' => $this->l1->id,
            'slug' => 'quiz-val-test',
            'title' => 'Quiz Validation',
            'status' => 'draft',
        ]);

        $this->withToken($this->adminToken)
            ->postJson("/api/v1/admin/quizzes/{$quiz->id}/questions", [
                'prompt' => '',
                'type' => 'invalid_type',
                'answers' => [],
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['prompt', 'type', 'answers']]]);

        // Fiche invalide
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/fiches', [
                'title' => '',
                'status' => 'unknown',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['title', 'status']]]);

        // Glossaire invalide
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/admin/glossary-terms', [
                'level_id' => 'l99',
                'term' => '',
                'definition' => '',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['level_id', 'term', 'definition']]]);
    }

    public function test_admin_user_update_validation_rules(): void
    {
        $target = User::factory()->create(['role' => 'utilisateur']);

        $this->withToken($this->adminToken)
            ->patchJson("/api/v1/admin/users/{$target->id}", [
                'role' => 'hacker_role',
                'plan' => 'unlimited',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['error' => ['details' => ['role', 'plan']]]);
    }
}
