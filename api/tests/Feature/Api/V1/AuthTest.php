<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_fetch_profile_and_logout(): void
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Koffi Jean',
            'email' => 'koffi@example.com',
            'password' => 'MotDePasse123!',
            'device_name' => 'test-suite',
        ]);

        $register
            ->assertCreated()
            ->assertJsonPath('data.user.email', 'koffi@example.com')
            ->assertJsonPath('data.user.role', 'student')
            ->assertJsonPath('data.user.plan', 'free')
            ->assertJsonPath('data.token_type', 'Bearer');

        $token = $register->json('data.token');
        $this->assertNotEmpty($token);

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'koffi@example.com');

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk();
    }

    public function test_student_cannot_access_admin_route(): void
    {
        $student = User::factory()->create();
        $studentToken = $student->createToken('student-test', $student->abilitiesForRole())->plainTextToken;

        $this->withToken($studentToken)
            ->getJson('/api/v1/admin/status')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_admin_can_access_admin_route(): void
    {
        $admin = User::factory()->create();
        $admin->role = User::ROLE_ADMIN;
        $admin->save();
        $adminToken = $admin->createToken('admin-test', $admin->abilitiesForRole())->plainTextToken;

        $this->withToken($adminToken)
            ->getJson('/api/v1/admin/status')
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'etudiant@example.com',
            'password' => 'BonMotDePasse123!',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'etudiant@example.com',
            'password' => 'MauvaisMotDePasse',
        ])
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'INVALID_CREDENTIALS');
    }
}
