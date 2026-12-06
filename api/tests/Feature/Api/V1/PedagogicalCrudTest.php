<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PedagogicalCrudTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $admin = User::factory()->create();
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        return $admin->createToken('admin-crud', $admin->abilitiesForRole())->plainTextToken;
    }

    private function studentToken(): string
    {
        $student = User::factory()->create();

        return $student->createToken('student-crud', $student->abilitiesForRole())->plainTextToken;
    }

    public function test_admin_can_crud_chapters_and_html_is_sanitized(): void
    {
        $token = $this->adminToken();

        $created = $this->withToken($token)->postJson('/api/v1/admin/chapters', [
            'level_id' => 'l1',
            'title' => 'La partie double',
            'summary' => 'Principe fondamental SYSCOHADA',
            'minutes' => 15,
            'is_key' => true,
            'content_html' => '<h3>Intro</h3><p onclick="alert(1)">Texte</p><script>evil()</script>',
            'recap' => ['Débit = Crédit'],
            'published' => true,
        ]);

        $created
            ->assertCreated()
            ->assertJsonPath('data.slug', 'la-partie-double')
            ->assertJsonPath('data.is_key', true);

        $html = (string) $created->json('data.content_html');
        $this->assertStringContainsString('<h3>Intro</h3>', $html);
        $this->assertStringNotContainsString('<script>', $html);
        $this->assertStringNotContainsString('onclick', $html);

        $id = $created->json('data.id');

        $this->getJson('/api/v1/chapters?level_id=l1')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withToken($token)->putJson("/api/v1/admin/chapters/{$id}", [
            'level_id' => 'l1',
            'title' => 'La partie double (révisé)',
            'published' => false,
        ])->assertOk()->assertJsonPath('data.published', false);

        // Brouillon masqué côté public
        $this->getJson('/api/v1/chapters?level_id=l1')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // Visible côté admin
        $this->withToken($token)->getJson('/api/v1/admin/chapters?level_id=l1')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withToken($token)->deleteJson("/api/v1/admin/chapters/{$id}")
            ->assertOk()
            ->assertJsonPath('data.deleted', true);
    }

    public function test_admin_can_crud_exercises_quiz_and_glossary_and_bundle_works(): void
    {
        $token = $this->adminToken();

        $ex = $this->withToken($token)->postJson('/api/v1/admin/exercises', [
            'level_id' => 'l1',
            'title' => 'Facture avec remise',
            'type' => 'facture',
            'chapter_slug' => 'facture',
            'difficulty' => 'Intermédiaire',
            'context' => 'Achat brut 100 000 F CFA, remise 5%, TVA 18%.',
            'payload' => ['ops' => []],
            'published' => true,
        ])->assertCreated();

        $quiz = $this->withToken($token)->postJson('/api/v1/admin/quiz-questions', [
            'level_id' => 'l1',
            'chapter_slug' => 'tva',
            'question' => 'Quel est le taux normal de TVA au Bénin ?',
            'options' => ['10 %', '15 %', '18 %', '20 %'],
            'answer_index' => 2,
            'explanation' => 'Le taux normal de TVA au Bénin est de 18 %.',
            'is_calc' => false,
            'published' => true,
        ])->assertCreated();

        $term = $this->withToken($token)->postJson('/api/v1/admin/glossary-terms', [
            'level_id' => 'l1',
            'term' => 'Escompte de règlement',
            'account_ref' => '673 / 773',
            'definition' => 'Réduction financière accordée pour paiement anticipé.',
            'published' => true,
        ])->assertCreated();

        // Bundle agrégé par niveau
        $this->getJson('/api/v1/levels/l1/bundle')
            ->assertOk()
            ->assertJsonPath('meta.counts.exercises', 1)
            ->assertJsonPath('meta.counts.quiz_questions', 1)
            ->assertJsonPath('meta.counts.glossary_terms', 1);

        // Niveau invalide -> 404 JSON
        $this->getJson('/api/v1/levels/l9/bundle')
            ->assertNotFound()
            ->assertJsonPath('error.code', 'NOT_FOUND');

        // Mise à jour + suppression
        $this->withToken($token)->putJson('/api/v1/admin/glossary-terms/'.$term->json('data.id'), [
            'level_id' => 'l1',
            'term' => 'Escompte de règlement',
            'account_ref' => '673',
            'definition' => 'Réduction financière pour règlement anticipé.',
        ])->assertOk()->assertJsonPath('data.account_ref', '673');

        $this->withToken($token)->deleteJson('/api/v1/admin/exercises/'.$ex->json('data.id'))->assertOk();
        $this->withToken($token)->deleteJson('/api/v1/admin/quiz-questions/'.$quiz->json('data.id'))->assertOk();
        $this->withToken($token)->deleteJson('/api/v1/admin/glossary-terms/'.$term->json('data.id'))->assertOk();
    }

    public function test_student_is_forbidden_from_admin_crud_endpoints(): void
    {
        $token = $this->studentToken();

        $this->withToken($token)->postJson('/api/v1/admin/chapters', [
            'level_id' => 'l1',
            'title' => 'Tentative interdite',
        ])->assertForbidden()->assertJsonPath('error.code', 'FORBIDDEN');

        $this->withToken($token)->postJson('/api/v1/admin/quiz-questions', [
            'level_id' => 'l1',
            'question' => 'Question interdite ?',
            'options' => ['A', 'B'],
            'answer_index' => 0,
        ])->assertForbidden()->assertJsonPath('error.code', 'FORBIDDEN');
    }
}
