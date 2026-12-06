<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private const MAX_LOGIN_ATTEMPTS = 5;
    private const DECAY_SECONDS = 60;

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::create([
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'password' => $data['password'],
        ]);

        $user->refresh();
        [$token, $expiresAt] = $this->issueToken($user, $data['device_name'] ?? 'web-pwa');

        return response()->json([
            'data' => [
                'user' => new UserResource($user),
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_at' => $expiresAt?->toIso8601String(),
            ],
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        return $this->authenticate($request, requireAdmin: false);
    }

    public function adminLogin(LoginRequest $request): JsonResponse
    {
        return $this->authenticate($request, requireAdmin: true);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user?->currentAccessToken();

        return response()->json([
            'data' => [
                'user' => new UserResource($user),
                'token_expires_at' => $token?->expires_at?->toIso8601String(),
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $user?->currentAccessToken()?->delete();

        if ($user?->isTeacherOrAdmin()) {
            $this->activityLogger->log($user, 'auth.logout', $user, 'Déconnexion de l\'appareil courant', [], $request);
        }

        return response()->json([
            'data' => [
                'message' => 'Déconnexion réussie.',
            ],
        ]);
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $user = $request->user();
        $revoked = (int) $user?->tokens()->delete();

        if ($user?->isTeacherOrAdmin()) {
            $this->activityLogger->log(
                $user,
                'auth.logout_all',
                $user,
                'Révocation de toutes les sessions actives',
                ['revoked_tokens' => $revoked],
                $request,
            );
        }

        return response()->json([
            'data' => [
                'message' => 'Toutes les sessions ont été révoquées.',
                'revoked_tokens' => $revoked,
            ],
        ]);
    }

    private function authenticate(LoginRequest $request, bool $requireAdmin): JsonResponse
    {
        $data = $request->validated();
        $email = strtolower(trim($data['email']));
        $throttleKey = $this->throttleKey($email, (string) $request->ip());

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_LOGIN_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return response()->json([
                'error' => [
                    'code' => 'TOO_MANY_ATTEMPTS',
                    'message' => "Trop de tentatives de connexion. Réessayez dans {$seconds} secondes.",
                    'retry_after' => $seconds,
                ],
            ], 429);
        }

        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            if ($requireAdmin) {
                $this->activityLogger->log(
                    null,
                    'auth.admin_login_failed',
                    null,
                    'Tentative de connexion admin échouée',
                    ['email' => $email],
                    $request,
                );
            }

            return response()->json([
                'error' => [
                    'code' => 'INVALID_CREDENTIALS',
                    'message' => 'Adresse e-mail ou mot de passe incorrect.',
                ],
            ], 401);
        }

        if ($requireAdmin && ! $user->isTeacherOrAdmin()) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);
            $this->activityLogger->log(
                $user,
                'auth.admin_login_denied',
                $user,
                'Accès admin refusé : rôle insuffisant',
                ['role' => $user->role],
                $request,
            );

            return response()->json([
                'error' => [
                    'code' => 'FORBIDDEN',
                    'message' => 'Ce compte ne dispose pas des droits d\'administration.',
                ],
            ], 403);
        }

        RateLimiter::clear($throttleKey);

        $deviceName = $data['device_name'] ?? ($requireAdmin ? 'admin-mobile-pwa' : 'web-pwa');
        [$token, $expiresAt] = $this->issueToken($user, $deviceName, $requireAdmin);

        if ($user->isTeacherOrAdmin()) {
            $this->activityLogger->log(
                $user,
                $requireAdmin ? 'auth.admin_login' : 'auth.login',
                $user,
                'Connexion réussie',
                ['device' => $deviceName],
                $request,
            );
        }

        return response()->json([
            'data' => [
                'user' => new UserResource($user),
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_at' => $expiresAt?->toIso8601String(),
            ],
        ]);
    }

    /**
     * @return array{0: string, 1: \Illuminate\Support\Carbon|null}
     */
    private function issueToken(User $user, string $deviceName, bool $adminContext = false): array
    {
        $minutes = ($adminContext || $user->isTeacherOrAdmin())
            ? (int) config('sanctum.admin_expiration', 1440)
            : (int) config('sanctum.expiration', 10080);

        $expiresAt = $minutes > 0 ? now()->addMinutes($minutes) : null;
        $plainText = $user->createToken($deviceName, $user->abilitiesForRole(), $expiresAt)->plainTextToken;

        return [$plainText, $expiresAt];
    }

    private function throttleKey(string $email, string $ip): string
    {
        return 'auth-login:'.Str::lower($email).'|'.$ip;
    }
}
