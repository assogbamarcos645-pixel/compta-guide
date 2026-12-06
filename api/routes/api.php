<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ChapterController;
use App\Http\Controllers\Api\V1\ExerciseController;
use App\Http\Controllers\Api\V1\GlossaryTermController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\LevelBundleController;
use App\Http\Controllers\Api\V1\QuizQuestionController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Santé de l'API (public)
    Route::get('/health', HealthController::class)->name('api.v1.health');

    // Lecture publique des contenus publiés
    Route::get('/levels/{level}/bundle', LevelBundleController::class)->name('api.v1.levels.bundle');
    Route::get('/chapters', [ChapterController::class, 'index'])->name('api.v1.chapters.index');
    Route::get('/chapters/{chapter}', [ChapterController::class, 'show'])->name('api.v1.chapters.show');
    Route::get('/exercises', [ExerciseController::class, 'index'])->name('api.v1.exercises.index');
    Route::get('/exercises/{exercise}', [ExerciseController::class, 'show'])->name('api.v1.exercises.show');
    Route::get('/quiz-questions', [QuizQuestionController::class, 'index'])->name('api.v1.quiz-questions.index');
    Route::get('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'show'])->name('api.v1.quiz-questions.show');
    Route::get('/glossary-terms', [GlossaryTermController::class, 'index'])->name('api.v1.glossary-terms.index');
    Route::get('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'show'])->name('api.v1.glossary-terms.show');

    // Authentification Sanctum (protégée par rate limiting)
    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register'])
            ->middleware('throttle:10,1')
            ->name('api.v1.auth.register');

        Route::post('/login', [AuthController::class, 'login'])
            ->middleware('throttle:20,1')
            ->name('api.v1.auth.login');

        Route::post('/admin/login', [AuthController::class, 'adminLogin'])
            ->middleware('throttle:20,1')
            ->name('api.v1.auth.admin.login');

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me'])->name('api.v1.auth.me');
            Route::post('/logout', [AuthController::class, 'logout'])->name('api.v1.auth.logout');
            Route::post('/logout-all', [AuthController::class, 'logoutAll'])->name('api.v1.auth.logout-all');
        });
    });

    // Espace Administration CRUD (réservé aux rôles admin & teacher)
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

            Route::apiResource('chapters', ChapterController::class);
            Route::apiResource('exercises', ExerciseController::class);
            Route::apiResource('quiz-questions', QuizQuestionController::class);
            Route::apiResource('glossary-terms', GlossaryTermController::class);
        });
});
