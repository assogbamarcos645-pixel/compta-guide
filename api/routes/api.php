<?php

use App\Http\Controllers\Api\V1\ActivityLogController;
use App\Http\Controllers\Api\V1\AdminUserController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ChapterController;
use App\Http\Controllers\Api\V1\CourseController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\ExerciseController;
use App\Http\Controllers\Api\V1\FicheController;
use App\Http\Controllers\Api\V1\GlossaryTermController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\LevelBundleController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\QuizController;
use App\Http\Controllers\Api\V1\QuizQuestionController;
use App\Http\Controllers\Api\V1\StudentProgressController;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Level;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Santé de l'API & spécification OpenAPI (public)
    Route::get('/health', HealthController::class)->name('api.v1.health');
    Route::get('/openapi.yaml', static function () {
        $path = base_path('docs/openapi.yaml');
        abort_unless(file_exists($path), 404);

        return response()->file($path, [
            'Content-Type' => 'application/yaml; charset=utf-8',
            'Cache-Control' => 'public, max-age=300',
        ]);
    })->name('api.v1.openapi');

    // Référentiels publics (niveaux & catégories — cache serveur + HTTP)
    Route::get('/levels', static fn (): JsonResponse => response()->json([
        'data' => Cache::remember('api.v1.levels', 120, static fn () => Level::query()->published()->orderBy('position')->get(['id', 'code', 'slug', 'short_name', 'name', 'position'])->all()),
    ])->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300'))->name('api.v1.levels.index');

    Route::get('/categories', static fn (): JsonResponse => response()->json([
        'data' => Cache::remember('api.v1.categories', 120, static fn () => Category::query()->published()->orderBy('position')->get(['id', 'slug', 'name', 'position'])->all()),
    ])->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300'))->name('api.v1.categories.index');

    // Lecture publique des contenus publiés
    Route::get('/levels/{level}/bundle', LevelBundleController::class)->name('api.v1.levels.bundle');
    Route::get('/courses', [CourseController::class, 'index'])->name('api.v1.courses.index');
    Route::get('/courses/{slug}', [CourseController::class, 'showBySlug'])->name('api.v1.courses.show');
    Route::get('/courses/{slug}/chapters', [CourseController::class, 'chapters'])->name('api.v1.courses.chapters');
    Route::get('/chapters', [ChapterController::class, 'index'])->name('api.v1.chapters.index');
    Route::get('/chapters/{chapter}', [ChapterController::class, 'show'])->name('api.v1.chapters.show');
    Route::get('/exercises', [ExerciseController::class, 'index'])->name('api.v1.exercises.index');
    Route::get('/exercises/{exercise}', [ExerciseController::class, 'show'])->name('api.v1.exercises.show');
    Route::get('/exercises/{exercise}/correction', [ExerciseController::class, 'correction'])->name('api.v1.exercises.correction');
    Route::get('/quizzes', [QuizController::class, 'index'])->name('api.v1.quizzes.index');
    Route::get('/quizzes/{slug}', [QuizController::class, 'showBySlug'])->name('api.v1.quizzes.show');
    Route::post('/quizzes/{slug}/submit', [QuizController::class, 'submit'])
        ->middleware('throttle:30,1')
        ->name('api.v1.quizzes.submit');
    Route::get('/quiz-questions', [QuizQuestionController::class, 'index'])->name('api.v1.quiz-questions.index');
    Route::get('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'show'])->name('api.v1.quiz-questions.show');
    Route::get('/fiches', [FicheController::class, 'index'])->name('api.v1.fiches.index');
    Route::get('/fiches/{slug}', [FicheController::class, 'showBySlug'])->name('api.v1.fiches.show');
    Route::get('/fiches/{slug}/media/{media}', [FicheController::class, 'downloadMedia'])->name('api.v1.fiches.media.download');
    Route::get('/media/{media}', [MediaController::class, 'download'])->name('api.v1.media.download');
    Route::get('/glossary', [GlossaryTermController::class, 'index'])->name('api.v1.glossary.index');
    Route::get('/glossary-terms', [GlossaryTermController::class, 'index'])->name('api.v1.glossary-terms.index');
    Route::get('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'show'])->name('api.v1.glossary-terms.show');

    // Offres & Monétisation Mobile Money (FedaPay / SasPay / KKiaPay)
    Route::get('/plans', [PaymentController::class, 'plans'])->name('api.v1.plans.index');
    Route::get('/webhooks/payments/{provider}', static fn (string $provider): JsonResponse => response()->json([
        'data' => ['status' => 'ok', 'provider' => $provider],
    ]))->name('api.v1.webhooks.payments.ping');
    Route::post('/webhooks/payments/{provider}', [PaymentController::class, 'webhook'])
        ->middleware('throttle:60,1')
        ->name('api.v1.webhooks.payments');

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

    // Progression étudiant synchronisée dans le cloud (auth:sanctum)
    Route::prefix('student')
        ->middleware(['auth:sanctum', 'throttle:60,1'])
        ->group(function (): void {
            Route::get('/progress', [StudentProgressController::class, 'index'])->name('api.v1.student.progress.index');
            Route::put('/progress/{level}', [StudentProgressController::class, 'upsert'])->name('api.v1.student.progress.upsert');
        });

    // Paiements étudiant Mobile Money (auth:sanctum)
    Route::prefix('payments')
        ->middleware(['auth:sanctum', 'throttle:30,1'])
        ->group(function (): void {
            Route::get('/me', [PaymentController::class, 'myPayments'])->name('api.v1.payments.me');
            Route::post('/checkout', [PaymentController::class, 'checkout'])->name('api.v1.payments.checkout');
            Route::post('/{payment}/verify', [PaymentController::class, 'verify'])->name('api.v1.payments.verify');
            Route::post('/{payment}/consume', [PaymentController::class, 'consume'])->name('api.v1.payments.consume');
        });

    // Espace Administration protégé par Sanctum + rôles + permissions granulaires + rate limiting
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'throttle:120,1', 'role:super_admin,admin_contenu,editeur,admin,teacher'])
        ->group(function (): void {
            Route::get('/status', static fn (Request $request): JsonResponse => response()->json([
                'data' => [
                    'status' => 'ok',
                    'role' => $request->user()->role,
                    'roles' => $request->user()->effectiveRoles(),
                    'permissions' => $request->user()->effectivePermissions(),
                    'api_version' => 'v1',
                ],
            ]))->name('api.v1.admin.status');

            Route::get('/dashboard/stats', [DashboardController::class, 'stats'])->name('api.v1.admin.dashboard.stats');

            // Cours
            Route::get('/courses', [CourseController::class, 'index'])->middleware('permission:courses.view')->name('api.v1.admin.courses.index');
            Route::post('/courses', [CourseController::class, 'store'])->middleware('permission:courses.create')->name('api.v1.admin.courses.store');
            Route::get('/courses/{course}', [CourseController::class, 'showAdmin'])->middleware('permission:courses.view')->name('api.v1.admin.courses.show');
            Route::patch('/courses/{course}', [CourseController::class, 'update'])->middleware('permission:courses.update')->name('api.v1.admin.courses.update');
            Route::put('/courses/{course}', [CourseController::class, 'update'])->middleware('permission:courses.update');
            Route::delete('/courses/{course}', [CourseController::class, 'destroy'])->middleware('permission:courses.delete')->name('api.v1.admin.courses.destroy');
            Route::post('/courses/{course}/chapters', [ChapterController::class, 'storeForCourse'])->middleware('permission:courses.create')->name('api.v1.admin.courses.chapters.store');

            // Chapitres / Cours
            Route::get('/chapters', [ChapterController::class, 'index'])->middleware('permission:courses.view');
            Route::get('/chapters/{chapter}', [ChapterController::class, 'show'])->middleware('permission:courses.view');
            Route::post('/chapters', [ChapterController::class, 'store'])->middleware('permission:courses.create');
            Route::put('/chapters/{chapter}', [ChapterController::class, 'update'])->middleware('permission:courses.update');
            Route::patch('/chapters/{chapter}', [ChapterController::class, 'update'])->middleware('permission:courses.update');
            Route::delete('/chapters/{chapter}', [ChapterController::class, 'destroy'])->middleware('permission:courses.delete');

            // Exercices
            Route::get('/exercises', [ExerciseController::class, 'index'])->middleware('permission:exercises.view');
            Route::get('/exercises/{exercise}', [ExerciseController::class, 'show'])->middleware('permission:exercises.view');
            Route::post('/exercises', [ExerciseController::class, 'store'])->middleware('permission:exercises.create');
            Route::put('/exercises/{exercise}', [ExerciseController::class, 'update'])->middleware('permission:exercises.update');
            Route::patch('/exercises/{exercise}', [ExerciseController::class, 'update'])->middleware('permission:exercises.update');
            Route::post('/exercises/{exercise}/publish', [ExerciseController::class, 'publish'])->middleware('permission:exercises.update')->name('api.v1.admin.exercises.publish');
            Route::delete('/exercises/{exercise}', [ExerciseController::class, 'destroy'])->middleware('permission:exercises.delete');

            // Quiz complets (Quiz -> Questions -> Réponses)
            Route::get('/quizzes', [QuizController::class, 'index'])->middleware('permission:quizzes.view')->name('api.v1.admin.quizzes.index');
            Route::post('/quizzes', [QuizController::class, 'store'])->middleware('permission:quizzes.create')->name('api.v1.admin.quizzes.store');
            Route::get('/quizzes/{quiz}', [QuizController::class, 'showAdmin'])->middleware('permission:quizzes.view')->name('api.v1.admin.quizzes.show');
            Route::patch('/quizzes/{quiz}', [QuizController::class, 'update'])->middleware('permission:quizzes.update')->name('api.v1.admin.quizzes.update');
            Route::put('/quizzes/{quiz}', [QuizController::class, 'update'])->middleware('permission:quizzes.update');
            Route::post('/quizzes/{quiz}/publish', [QuizController::class, 'togglePublish'])->middleware('permission:quizzes.update')->name('api.v1.admin.quizzes.publish');
            Route::delete('/quizzes/{quiz}', [QuizController::class, 'destroy'])->middleware('permission:quizzes.delete')->name('api.v1.admin.quizzes.destroy');

            Route::post('/quizzes/{quiz}/questions', [QuizController::class, 'storeQuestion'])->middleware('permission:quizzes.create')->name('api.v1.admin.quizzes.questions.store');
            Route::post('/quizzes/{quiz}/questions/reorder', [QuizController::class, 'reorderQuestions'])->middleware('permission:quizzes.update')->name('api.v1.admin.quizzes.questions.reorder');
            Route::patch('/quizzes/{quiz}/questions/{question}', [QuizController::class, 'updateQuestion'])->middleware('permission:quizzes.update')->name('api.v1.admin.quizzes.questions.update');
            Route::put('/quizzes/{quiz}/questions/{question}', [QuizController::class, 'updateQuestion'])->middleware('permission:quizzes.update');
            Route::delete('/quizzes/{quiz}/questions/{question}', [QuizController::class, 'destroyQuestion'])->middleware('permission:quizzes.delete')->name('api.v1.admin.quizzes.questions.destroy');

            // Quiz (questions simples héritées)
            Route::get('/quiz-questions', [QuizQuestionController::class, 'index'])->middleware('permission:quizzes.view');
            Route::get('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'show'])->middleware('permission:quizzes.view');
            Route::post('/quiz-questions', [QuizQuestionController::class, 'store'])->middleware('permission:quizzes.create');
            Route::put('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'update'])->middleware('permission:quizzes.update');
            Route::patch('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'update'])->middleware('permission:quizzes.update');
            Route::delete('/quiz-questions/{quizQuestion}', [QuizQuestionController::class, 'destroy'])->middleware('permission:quizzes.delete');

            // Fiches pédagogiques & Médias (PDF / images)
            Route::get('/fiches', [FicheController::class, 'index'])->middleware('permission:fiches.view')->name('api.v1.admin.fiches.index');
            Route::post('/fiches', [FicheController::class, 'store'])->middleware('permission:fiches.create')->name('api.v1.admin.fiches.store');
            Route::get('/fiches/{fiche}', [FicheController::class, 'showAdmin'])->middleware('permission:fiches.view')->name('api.v1.admin.fiches.show');
            Route::patch('/fiches/{fiche}', [FicheController::class, 'update'])->middleware('permission:fiches.update')->name('api.v1.admin.fiches.update');
            Route::put('/fiches/{fiche}', [FicheController::class, 'update'])->middleware('permission:fiches.update');
            Route::post('/fiches/{fiche}/publish', [FicheController::class, 'togglePublish'])->middleware('permission:fiches.update')->name('api.v1.admin.fiches.publish');
            Route::delete('/fiches/{fiche}', [FicheController::class, 'destroy'])->middleware('permission:fiches.delete')->name('api.v1.admin.fiches.destroy');

            Route::post('/fiches/{fiche}/media', [FicheController::class, 'uploadMedia'])->middleware('permission:media.manage')->name('api.v1.admin.fiches.media.store');
            Route::delete('/fiches/{fiche}/media/{media}', [FicheController::class, 'deleteMedia'])->middleware('permission:media.manage')->name('api.v1.admin.fiches.media.destroy');

            // Glossaire
            Route::get('/glossary-terms', [GlossaryTermController::class, 'index'])->middleware('permission:glossaire.view');
            Route::get('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'show'])->middleware('permission:glossaire.view');
            Route::post('/glossary-terms', [GlossaryTermController::class, 'store'])->middleware('permission:glossaire.create');
            Route::put('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'update'])->middleware('permission:glossaire.update');
            Route::patch('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'update'])->middleware('permission:glossaire.update');
            Route::post('/glossary-terms/{glossaryTerm}/publish', [GlossaryTermController::class, 'togglePublish'])->middleware('permission:glossaire.update')->name('api.v1.admin.glossary-terms.publish');
            Route::delete('/glossary-terms/{glossaryTerm}', [GlossaryTermController::class, 'destroy'])->middleware('permission:glossaire.delete');

            // Bibliothèque Médias centralisée (permission: media.manage)
            Route::get('/media', [MediaController::class, 'index'])->middleware('permission:media.manage')->name('api.v1.admin.media.index');
            Route::post('/media', [MediaController::class, 'store'])->middleware('permission:media.manage')->name('api.v1.admin.media.store');
            Route::get('/media/{media}', [MediaController::class, 'show'])->middleware('permission:media.manage')->name('api.v1.admin.media.show');
            Route::patch('/media/{media}/attach', [MediaController::class, 'attach'])->middleware('permission:media.manage')->name('api.v1.admin.media.attach');
            Route::delete('/media/{media}', [MediaController::class, 'destroy'])->middleware('permission:media.manage')->name('api.v1.admin.media.destroy');

            // Utilisateurs (permission: users.manage)
            Route::get('/users', [AdminUserController::class, 'index'])->middleware('permission:users.manage')->name('api.v1.admin.users.index');
            Route::post('/users', [AdminUserController::class, 'store'])->middleware('permission:users.manage')->name('api.v1.admin.users.store');
            Route::patch('/users/{user}', [AdminUserController::class, 'update'])->middleware('permission:users.manage')->name('api.v1.admin.users.update');

            // Revenus & Paiements Mobile Money (permission: users.manage)
            Route::get('/payments', [PaymentController::class, 'adminIndex'])->middleware('permission:users.manage')->name('api.v1.admin.payments.index');
            Route::delete('/payments', [PaymentController::class, 'adminPurge'])->middleware('permission:users.manage')->name('api.v1.admin.payments.purge');
            Route::post('/payments/{payment}/approve', [PaymentController::class, 'adminApprove'])->middleware('permission:users.manage')->name('api.v1.admin.payments.approve');
            Route::delete('/payments/{payment}', [PaymentController::class, 'adminDestroy'])->middleware('permission:users.manage')->name('api.v1.admin.payments.destroy');

            // Journaux d'activité (permission: logs.view)
            Route::get('/activity-logs', [ActivityLogController::class, 'index'])->middleware('permission:logs.view')->name('api.v1.admin.logs.index');
            Route::get('/activity-logs/{activityLog}', [ActivityLogController::class, 'show'])->middleware('permission:logs.view')->name('api.v1.admin.logs.show');

            // Paramètres plateforme (permission: settings.manage)
            Route::get('/settings', static fn (): JsonResponse => response()->json([
                'data' => [
                    'app_name' => config('app.name'),
                    'api_version' => 'v1',
                    'sanctum_admin_expiration' => config('sanctum.admin_expiration'),
                ],
            ]))->middleware('permission:settings.manage')->name('api.v1.admin.settings.index');
        });
});
