<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\QuestionRequest;
use App\Http\Requests\Api\V1\QuizRequest;
use App\Http\Requests\Api\V1\ReorderQuestionsRequest;
use App\Http\Requests\Api\V1\SubmitQuizRequest;
use App\Http\Resources\Api\V1\QuestionResource;
use App\Http\Resources\Api\V1\QuizResource;
use App\Models\Question;
use App\Models\Quiz;
use App\Services\ActivityLogger;
use App\Services\QuizEvaluationService;
use App\Support\ContentQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class QuizController extends Controller
{
    private const ALLOWED_SORTS = ['created_at', 'title', 'published_at', 'duration_minutes', 'passing_score'];

    public function __construct(
        private readonly QuizEvaluationService $evaluator,
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdmin = $request->is('api/v1/admin/*');

        $query = Quiz::query()->withCount(['questions' => static function ($q) use ($isAdmin): void {
            if (! $isAdmin) {
                $q->published();
            }
        }]);

        ContentQuery::applyVisibility($query, $request, $isAdmin);
        ContentQuery::applyLevelRelation($query, $request);

        if ($request->filled('course_id')) {
            $query->where('course_id', (string) $request->string('course_id'));
        }

        if ($request->filled('chapter_id')) {
            $query->where('chapter_id', (string) $request->string('chapter_id'));
        }

        if ($request->filled('category_id')) {
            $catId = trim((string) $request->string('category_id'));
            $query->whereHas('course', static fn ($q) => $q->where('category_id', $catId));
        }

        if ($request->filled('category')) {
            $catSlug = trim((string) $request->string('category'));
            $query->whereHas('course.category', static fn ($q) => $q->where('slug', $catSlug));
        }

        if (($term = ContentQuery::searchTerm($request)) !== null) {
            $search = '%'.$term.'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)->orWhere('description', 'like', $search);
            });
        }

        ContentQuery::applySort($query, $request, self::ALLOWED_SORTS, 'created_at', 'desc');
        $perPage = ContentQuery::perPage($request, 20);

        return QuizResource::collection($query->paginate($perPage)->withQueryString());
    }

    public function showBySlug(Request $request, string $slug): QuizResource
    {
        $user = $request->user('sanctum');
        $canViewDrafts = (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('quizzes.view'));

        $quiz = Quiz::query()
            ->where('slug', $slug)
            ->with([
                'questions' => static function ($q) use ($canViewDrafts): void {
                    if (! $canViewDrafts) {
                        $q->published();
                    }
                    $q->orderBy('position')->with('answers');
                },
            ])
            ->first();

        if (! $quiz || ($quiz->status !== Quiz::STATUS_PUBLISHED && ! $canViewDrafts)) {
            abort(404);
        }

        return new QuizResource($quiz);
    }

    public function submit(SubmitQuizRequest $request, string $slug): JsonResponse
    {
        $quiz = Quiz::query()->where('slug', $slug)->published()->first();
        if (! $quiz) {
            abort(404);
        }

        $result = $this->evaluator->evaluate($quiz, $request->validated()['answers']);

        return response()->json(['data' => $result]);
    }

    public function showAdmin(Quiz $quiz): QuizResource
    {
        $quiz->load(['questions' => static fn ($q) => $q->orderBy('position')->with('answers')]);

        return new QuizResource($quiz);
    }

    public function store(QuizRequest $request): JsonResponse
    {
        $data = $request->validated();
        $status = $data['status'] ?? Quiz::STATUS_DRAFT;

        $quiz = Quiz::create([
            'level_id' => $data['level_id'] ?? null,
            'course_id' => $data['course_id'] ?? null,
            'chapter_id' => $data['chapter_id'] ?? null,
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'title' => $data['title'],
            'description' => $data['description'] ?? '',
            'duration_minutes' => $data['duration_minutes'] ?? 20,
            'passing_score' => $data['passing_score'] ?? 60,
            'status' => $status,
            'published_at' => $status === Quiz::STATUS_PUBLISHED ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log($request->user(), 'quizzes.created', $quiz, "Création du quiz {$quiz->title}", [], $request);

        return (new QuizResource($quiz))->response()->setStatusCode(201);
    }

    public function update(QuizRequest $request, Quiz $quiz): QuizResource
    {
        $data = $request->validated();
        $patch = [];

        foreach (['level_id', 'course_id', 'chapter_id', 'slug', 'title', 'description', 'duration_minutes', 'passing_score', 'status'] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (($patch['status'] ?? null) === Quiz::STATUS_PUBLISHED && ! $quiz->published_at) {
            $patch['published_at'] = now();
        }

        $quiz->update($patch);
        $this->activityLogger->log($request->user(), 'quizzes.updated', $quiz, "Mise à jour du quiz {$quiz->title}", ['fields' => array_keys($patch)], $request);

        return new QuizResource($quiz->refresh());
    }

    public function togglePublish(Request $request, Quiz $quiz): QuizResource
    {
        $publish = $request->boolean('published', $quiz->status !== Quiz::STATUS_PUBLISHED);

        $quiz->update([
            'status' => $publish ? Quiz::STATUS_PUBLISHED : Quiz::STATUS_DRAFT,
            'published_at' => $publish ? ($quiz->published_at ?? now()) : null,
        ]);

        $this->activityLogger->log(
            $request->user(),
            $publish ? 'quizzes.published' : 'quizzes.unpublished',
            $quiz,
            ($publish ? 'Publication' : 'Dépublication')." du quiz {$quiz->title}",
            [],
            $request,
        );

        return new QuizResource($quiz->refresh());
    }

    public function destroy(Request $request, Quiz $quiz): JsonResponse
    {
        $quiz->update(['status' => Quiz::STATUS_ARCHIVED]);
        $quiz->delete();

        $this->activityLogger->log($request->user(), 'quizzes.deleted', $quiz, "Archivage/suppression du quiz {$quiz->title}", [], $request);

        return response()->json(['data' => ['deleted' => true, 'archived' => true]]);
    }

    public function storeQuestion(QuestionRequest $request, Quiz $quiz): JsonResponse
    {
        $data = $request->validated();

        $question = DB::transaction(static function () use ($quiz, $data): Question {
            $nextPos = $data['position'] ?? ($quiz->questions()->max('position') + 1);

            $question = $quiz->questions()->create([
                'position' => $nextPos,
                'type' => $data['type'],
                'prompt' => $data['prompt'],
                'explanation' => $data['explanation'] ?? '',
                'points' => $data['points'] ?? 1,
                'status' => $data['status'] ?? 'published',
            ]);

            foreach (array_values($data['answers']) as $idx => $ans) {
                $question->answers()->create([
                    'position' => $ans['position'] ?? ($idx + 1),
                    'label' => $ans['label'],
                    'is_correct' => (bool) $ans['is_correct'],
                ]);
            }

            return $question->load('answers');
        });

        $this->activityLogger->log($request->user(), 'quizzes.question_created', $question, "Ajout d'une question au quiz {$quiz->title}", [], $request);

        return (new QuestionResource($question))->response()->setStatusCode(201);
    }

    public function updateQuestion(QuestionRequest $request, Quiz $quiz, Question $question): QuestionResource
    {
        if ($question->quiz_id !== $quiz->id) {
            abort(404);
        }

        $data = $request->validated();

        DB::transaction(static function () use ($question, $data): void {
            $patch = [];
            foreach (['position', 'type', 'prompt', 'explanation', 'points', 'status'] as $field) {
                if (array_key_exists($field, $data)) {
                    $patch[$field] = $data[$field];
                }
            }
            if ($patch !== []) {
                $question->update($patch);
            }

            if (array_key_exists('answers', $data)) {
                $question->answers()->delete();
                foreach (array_values($data['answers']) as $idx => $ans) {
                    $question->answers()->create([
                        'position' => $ans['position'] ?? ($idx + 1),
                        'label' => $ans['label'],
                        'is_correct' => (bool) $ans['is_correct'],
                    ]);
                }
            }
        });

        $this->activityLogger->log($request->user(), 'quizzes.question_updated', $question, "Modification d'une question du quiz {$quiz->title}", [], $request);

        return new QuestionResource($question->refresh()->load('answers'));
    }

    public function destroyQuestion(Request $request, Quiz $quiz, Question $question): JsonResponse
    {
        if ($question->quiz_id !== $quiz->id) {
            abort(404);
        }

        $question->forceDelete();

        $this->activityLogger->log($request->user(), 'quizzes.question_deleted', $quiz, "Suppression d'une question du quiz {$quiz->title}", ['question_id' => $question->id], $request);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function reorderQuestions(ReorderQuestionsRequest $request, Quiz $quiz): JsonResponse
    {
        $order = $request->validated()['order'];
        $existingIds = $quiz->questions()->pluck('id')->all();

        foreach ($order as $qid) {
            if (! in_array($qid, $existingIds, true)) {
                return response()->json([
                    'error' => [
                        'code' => 'VALIDATION_ERROR',
                        'message' => 'Certaines questions n\'appartiennent pas à ce quiz.',
                    ],
                ], 422);
            }
        }

        DB::transaction(static function () use ($quiz, $order): void {
            foreach (array_values($order) as $index => $qid) {
                $quiz->questions()->where('id', $qid)->update(['position' => $index + 1]);
            }
        });

        $this->activityLogger->log($request->user(), 'quizzes.questions_reordered', $quiz, "Réordonnancement des questions du quiz {$quiz->title}", ['order' => $order], $request);

        return response()->json([
            'data' => QuestionResource::collection($quiz->questions()->orderBy('position')->with('answers')->get()),
        ]);
    }
}
