<?php

namespace Tests\Feature\Api\V1;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Sanctum\PersonalAccessToken;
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
        $this->assertNotEmpty($register->json('data.expires_at'));

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.user.email', 'koffi@example.com')
            ->assertJsonStructure(['data' => ['user', 'token_expires_at']]);

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk();

        // Le token révoqué ne doit plus exister en base
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_can_login_via_admin_endpoint_and_is_logged(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@compta-guide.bj',
            'password' => 'AdminSuperSecret123!',
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $res = $this->postJson('/api/v1/auth/admin/login', [
            'email' => 'admin@compta-guide.bj',
            'password' => 'AdminSuperSecret123!',
            'device_name' => 'mobile-pwa-android',
        ]);

        $res->assertOk()
            ->assertJsonPath('data.user.role', 'admin')
            ->assertJsonPath('data.token_type', 'Bearer');

        $this->assertNotEmpty($res->json('data.token'));
        $this->assertNotEmpty($res->json('data.expires_at'));

        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $admin->id,
            'action' => 'auth.admin_login',
        ]);
    }

    public function test_student_is_rejected_at_admin_login_without_token(): void
    {
        $student = User::factory()->create([
            'email' => 'student@compta-guide.bj',
            'password' => 'StudentSecret123!',
        ]);

        $this->postJson('/api/v1/auth/admin/login', [
            'email' => 'student@compta-guide.bj',
            'password' => 'StudentSecret123!',
        ])
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        $this->assertDatabaseCount('personal_access_tokens', 0);
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $student->id,
            'action' => 'auth.admin_login_denied',
        ]);
    }

    public function test_expired_token_is_rejected_with_401(): void
    {
        $admin = User::factory()->create();
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $issued = $admin->createToken('expired-phone', ['*'], now()->subMinute());

        $this->withToken($issued->plainTextToken)
            ->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_logout_all_revokes_every_device_session(): void
    {
        $admin = User::factory()->create();
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $t1 = $admin->createToken('phone-1', ['*'], now()->addDay())->plainTextToken;
        $admin->createToken('tablet-2', ['*'], now()->addDay());
        $this->assertSame(2, PersonalAccessToken::count());

        $this->withToken($t1)
            ->postJson('/api/v1/auth/logout-all')
            ->assertOk()
            ->assertJsonPath('data.revoked_tokens', 2);

        $this->assertSame(0, PersonalAccessToken::count());
    }

    public function test_brute_force_attempts_are_rate_limited_with_429(): void
    {
        RateLimiter::clear('auth-login:victim@example.com|127.0.0.1');

        User::factory()->create([
            'email' => 'victim@example.com',
            'password' => 'BonMotDePasse123!',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/admin/login', [
                'email' => 'victim@example.com',
                'password' => 'MauvaisMotDePasse',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/v1/auth/admin/login', [
            'email' => 'victim@example.com',
            'password' => 'MauvaisMotDePasse',
        ])
            ->assertStatus(429)
            ->assertJsonPath('error.code', 'TOO_MANY_ATTEMPTS')
            ->assertJsonStructure(['error' => ['code', 'message', 'retry_after']]);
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

    public function test_admin_and_pivot_teacher_can_access_admin_routes(): void
    {
        $this->seed(RoleSeeder::class);

        $teacher = User::factory()->create();
        $roleTeacher = Role::where('slug', 'teacher')->firstOrFail();
        $teacher->roles()->attach($roleTeacher->id);

        $token = $teacher->createToken('teacher-phone', $teacher->abilitiesForRole())->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/admin/status')
            ->assertOk();
    }

    public function test_all_admin_crud_endpoints_reject_unauthenticated_requests(): void
    {
        foreach ([
            '/api/v1/admin/chapters',
            '/api/v1/admin/exercises',
            '/api/v1/admin/quiz-questions',
            '/api/v1/admin/glossary-terms',
        ] as $endpoint) {
            $this->getJson($endpoint)
                ->assertUnauthorized()
                ->assertJsonPath('error.code', 'UNAUTHENTICATED');
        }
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
