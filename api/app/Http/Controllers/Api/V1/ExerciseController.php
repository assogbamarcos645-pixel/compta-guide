<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ExerciseRequest;
use App\Http\Resources\Api\V1\ExerciseResource;
use App\Models\Exercise;
use App\Services\ActivityLogger;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ExerciseController extends Controller
{
    private const ALLOWED_SORTS = ['position', 'title', 'published_at', 'created_at', 'difficulty'];

    public function __construct(
        private readonly HtmlSanitizer $sanitizer,
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdminRoute = $request->is('api/v1/admin/*');

        $query = Exercise::query()->with(['category']);

        if (! $isAdminRoute || ! $request->boolean('include_drafts', true)) {
            $query->published();
        } elseif ($request->filled('status')) {
            $query->where('status', (string) $request->string('status'));
        }

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if ($request->filled('course_id')) {
            $query->where('course_id', (string) $request->string('course_id'));
        }

        if ($request->filled('chapter_id')) {
            $query->where('chapter_id', (string) $request->string('chapter_id'));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (string) $request->string('category_id'));
        }

        if ($request->filled('category')) {
            $catSlug = (string) $request->string('category');
            $query->whereHas('category', static fn ($q) => $q->where('slug', $catSlug));
        }

        if ($request->filled('type')) {
            $query->where('type', (string) $request->string('type'));
        }

        if ($request->filled('difficulty')) {
            $query->where('difficulty', (string) $request->string('difficulty'));
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)
                    ->orWhere('context', 'like', $search)
                    ->orWhere('statement_html', 'like', $search);
            });
        }

        $sort = in_array((string) $request->string('sort'), self::ALLOWED_SORTS, true)
            ? (string) $request->string('sort')
            : 'position';
        $dir = strtolower((string) $request->string('dir', 'asc')) === 'desc' ? 'desc' : 'asc';

        $query->orderBy($sort, $dir)->orderBy('created_at');

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return ExerciseResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, Exercise $exercise): ExerciseResource
    {
        $user = $request->user('sanctum') ?? $request->user();
        if (! $exercise->published && ! $user?->isTeacherOrAdmin()) {
            abort(404);
        }

        $exercise->load(['category']);

        return new ExerciseResource($exercise);
    }

    public function correction(Request $request, Exercise $exercise): JsonResponse
    {
        $user = $request->user('sanctum') ?? $request->user();

        if (! $exercise->published && ! $user?->isTeacherOrAdmin()) {
            abort(404);
        }

        if (! $exercise->canViewCorrection($user)) {
            return response()->json([
                'error' => [
                    'code' => 'CORRECTION_LOCKED',
                    'message' => 'La correction de cet exercice n\'est pas encore publiée.',
                ],
            ], 403);
        }

        return response()->json([
            'data' => [
                'exercise_id' => $exercise->id,
                'correction_html' => $exercise->correction_html,
            ],
        ]);
    }

    public function store(ExerciseRequest $request): JsonResponse
    {
        $data = $request->validated();

        $published = array_key_exists('status', $data)
            ? $data['status'] === Exercise::STATUS_PUBLISHED
            : ($data['published'] ?? true);
        $status = $data['status'] ?? ($published ? Exercise::STATUS_PUBLISHED : Exercise::STATUS_DRAFT);

        $exercise = Exercise::create([
            'level_id' => $data['level_id'],
            'course_id' => $data['course_id'] ?? null,
            'chapter_id' => $data['chapter_id'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'position' => $data['position'] ?? 0,
            'title' => $data['title'],
            'type' => $data['type'],
            'chapter_slug' => $data['chapter_slug'] ?? '',
            'difficulty' => $data['difficulty'] ?? 'Intermédiaire',
            'source' => $data['source'] ?? '',
            'context' => $data['context'] ?? '',
            'statement_html' => $this->sanitizer->clean($data['statement_html'] ?? ''),
            'correction_html' => $this->sanitizer->clean($data['correction_html'] ?? ''),
            'correction_public' => $data['correction_public'] ?? false,
            'payload' => $data['payload'] ?? [],
            'published' => $published,
            'status' => $status,
            'published_at' => $published ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log(
            $request->user(),
            'exercises.created',
            $exercise,
            "Création de l'exercice {$exercise->title}",
            ['slug' => $exercise->slug, 'status' => $exercise->status],
            $request,
        );

        return (new ExerciseResource($exercise->load(['category'])))
            ->response()
            ->setStatusCode(201);
    }

    public function update(ExerciseRequest $request, Exercise $exercise): ExerciseResource
    {
        $data = $request->validated();

        $patch = [];
        foreach ([
            'level_id', 'course_id', 'chapter_id', 'category_id', 'slug', 'position',
            'title', 'type', 'chapter_slug', 'difficulty', 'source', 'context',
            'correction_public', 'payload',
        ] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (array_key_exists('statement_html', $data)) {
            $patch['statement_html'] = $this->sanitizer->clean((string) ($data['statement_html'] ?? ''));
        }

        if (array_key_exists('correction_html', $data)) {
            $patch['correction_html'] = $this->sanitizer->clean((string) ($data['correction_html'] ?? ''));
        }

        if (array_key_exists('status', $data)) {
            $patch['status'] = $data['status'];
            $patch['published'] = $data['status'] === Exercise::STATUS_PUBLISHED;
        } elseif (array_key_exists('published', $data)) {
            $patch['published'] = (bool) $data['published'];
            $patch['status'] = $patch['published'] ? Exercise::STATUS_PUBLISHED : Exercise::STATUS_DRAFT;
        }

        if (($patch['published'] ?? false) && ! $exercise->published_at) {
            $patch['published_at'] = now();
        }

        $exercise->update($patch);

        $this->activityLogger->log(
            $request->user(),
            'exercises.updated',
            $exercise,
            "Mise à jour de l'exercice {$exercise->title}",
            ['fields' => array_keys($patch)],
            $request,
        );

        return new ExerciseResource($exercise->refresh()->load(['category']));
    }

    public function publish(Request $request, Exercise $exercise): ExerciseResource
    {
        $exercise->update([
            'published' => true,
            'status' => Exercise::STATUS_PUBLISHED,
            'published_at' => $exercise->published_at ?? now(),
        ]);

        $this->activityLogger->log(
            $request->user(),
            'exercises.published',
            $exercise,
            "Publication de l'exercice {$exercise->title}",
            [],
            $request,
        );

        return new ExerciseResource($exercise->refresh()->load(['category']));
    }

    public function destroy(Request $request, Exercise $exercise): JsonResponse
    {
        $exercise->update([
            'published' => false,
            'status' => Exercise::STATUS_ARCHIVED,
        ]);
        $exercise->delete();

        $this->activityLogger->log(
            $request->user(),
            'exercises.deleted',
            $exercise,
            "Archivage/suppression de l'exercice {$exercise->title}",
            [],
            $request,
        );

        return response()->json(['data' => ['deleted' => true, 'archived' => true]]);
    }
}
