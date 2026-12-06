<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\HealthController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Santé de l'API (public)
    Route::get('/health', HealthController::class)->name('api.v1.health');

    // Authentification Sanctum (protégée par rate limiting)
    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register'])
            ->middleware('throttle:10,1')
            ->name('api.v1.auth.register');

        Route::post('/login', [AuthController::class, 'login'])
            ->middleware('throttle:10,1')
            ->name('api.v1.auth.login');

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me'])->name('api.v1.auth.me');
            Route::post('/logout', [AuthController::class, 'logout'])->name('api.v1.auth.logout');
        });
    });

    // Espace Administration (réservé aux rôles admin & teacher)
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:admin,teacher'])
        ->group(function (): void {
            Route::get('/status', static fn (Request $request): JsonResponse => response()->json([
                'data' => [
                    'status' => 'ok',
                    'role' => $request->user()->role,
                    'api_version' => 'v1',
                ],
            ]))->name('api.v1.admin.status');
        });
});
