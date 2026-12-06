<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CourseRequest;
use App\Http\Resources\Api\V1\ChapterResource;
use App\Http\Resources\Api\V1\CourseResource;
use App\Models\Course;
use App\Services\ActivityLogger;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class CourseController extends Controller
{
    private const ALLOWED_SORTS = ['position', 'title', 'published_at', 'created_at'];

    public function __construct(
        private readonly HtmlSanitizer $sanitizer,
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdminRoute = $request->is('api/v1/admin/*');

        $query = Course::query()
            ->with(['level', 'category'])
            ->withCount(['chapters' => static function ($q) use ($isAdminRoute): void {
                if (! $isAdminRoute) {
                    $q->published();
                }
            }]);

        if (! $isAdminRoute) {
            $query->published();
        } elseif ($request->filled('status')) {
            $query->where('status', (string) $request->string('status'));
        }

        if ($request->filled('level_id')) {
            $query->where('level_id', (string) $request->string('level_id'));
        }

        if ($request->filled('level')) {
            $levelCode = (string) $request->string('level');
            $query->whereHas('level', static fn ($q) => $q->where('code', $levelCode));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (string) $request->string('category_id'));
        }

        if ($request->filled('category')) {
            $catSlug = (string) $request->string('category');
            $query->whereHas('category', static fn ($q) => $q->where('slug', $catSlug));
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)
                    ->orWhere('summary', 'like', $search)
                    ->orWhere('description', 'like', $search);
            });
        }

        $sort = in_array((string) $request->string('sort'), self::ALLOWED_SORTS, true)
            ? (string) $request->string('sort')
            : 'position';
        $dir = strtolower((string) $request->string('dir', 'asc')) === 'desc' ? 'desc' : 'asc';

        $query->orderBy($sort, $dir)->orderBy('created_at', 'desc');

        $perPage = min(100, max(1, (int) $request->integer('per_page', 15)));

        return CourseResource::collection($query->paginate($perPage));
    }

    public function showBySlug(Request $request, string $slug): CourseResource
    {
        $user = $request->user('sanctum');
        $canViewDrafts = (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('courses.view'));

        $course = Course::query()
            ->where('slug', $slug)
            ->with([
                'level',
                'category',
                'chapters' => static function ($q) use ($canViewDrafts): void {
                    if (! $canViewDrafts) {
                        $q->published();
                    }
                    $q->orderBy('position');
                },
            ])
            ->first();

        if (! $course || ($course->status !== Course::STATUS_PUBLISHED && ! $canViewDrafts)) {
            abort(404);
        }

        return new CourseResource($course);
    }

    public function showAdmin(Course $course): CourseResource
    {
        $course->load(['level', 'category', 'chapters']);

        return new CourseResource($course);
    }

    public function chapters(Request $request, string $slug): AnonymousResourceCollection
    {
        $user = $request->user('sanctum');
        $canViewDrafts = (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('courses.view'));

        $course = Course::where('slug', $slug)->first();
        if (! $course || ($course->status !== Course::STATUS_PUBLISHED && ! $canViewDrafts)) {
            abort(404);
        }

        $query = $course->chapters()->orderBy('position');
        if (! $canViewDrafts) {
            $query->published();
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return ChapterResource::collection($query->paginate($perPage));
    }

    public function store(CourseRequest $request): JsonResponse
    {
        $data = $request->validated();
        $status = $data['status'] ?? Course::STATUS_DRAFT;
        $publishedAt = $data['published_at'] ?? ($status === Course::STATUS_PUBLISHED ? now() : null);

        $course = Course::create([
            'level_id' => $data['level_id'],
            'category_id' => $data['category_id'] ?? null,
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'title' => $data['title'],
            'summary' => $data['summary'] ?? '',
            'description' => $data['description'] ?? '',
            'content_html' => $this->sanitizer->clean($data['content_html'] ?? ''),
            'metadata' => $data['metadata'] ?? [],
            'position' => $data['position'] ?? 0,
            'status' => $status,
            'published_at' => $publishedAt,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log(
            $request->user(),
            'courses.created',
            $course,
            "Création du cours {$course->title}",
            ['slug' => $course->slug, 'status' => $course->status],
            $request,
        );

        $course->load(['level', 'category']);

        return (new CourseResource($course))
            ->response()
            ->setStatusCode(201);
    }

    public function update(CourseRequest $request, Course $course): CourseResource
    {
        $data = $request->validated();

        $patch = [];
        foreach (['level_id', 'category_id', 'slug', 'title', 'summary', 'description', 'metadata', 'position', 'status', 'published_at'] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (array_key_exists('content_html', $data)) {
            $patch['content_html'] = $this->sanitizer->clean((string) ($data['content_html'] ?? ''));
        }

        if (($patch['status'] ?? null) === Course::STATUS_PUBLISHED && ! $course->published_at && ! array_key_exists('published_at', $patch)) {
            $patch['published_at'] = now();
        }

        $course->update($patch);

        $this->activityLogger->log(
            $request->user(),
            'courses.updated',
            $course,
            "Mise à jour du cours {$course->title}",
            ['fields' => array_keys($patch)],
            $request,
        );

        return new CourseResource($course->refresh()->load(['level', 'category']));
    }

    public function destroy(Request $request, Course $course): JsonResponse
    {
        $chaptersCount = $course->chapters()->count();
        $force = $request->boolean('force', false);

        if ($chaptersCount > 0 && ! $force) {
            return response()->json([
                'error' => [
                    'code' => 'COURSE_HAS_CHAPTERS',
                    'message' => "Ce cours contient {$chaptersCount} chapitre(s). Confirmez avec force=1 pour l'archiver.",
                    'chapters_count' => $chaptersCount,
                ],
            ], 409);
        }

        $course->update(['status' => Course::STATUS_ARCHIVED]);
        $course->delete();

        $this->activityLogger->log(
            $request->user(),
            'courses.deleted',
            $course,
            "Archivage/suppression du cours {$course->title}",
            ['force' => $force, 'chapters_count' => $chaptersCount],
            $request,
        );

        return response()->json([
            'data' => [
                'deleted' => true,
                'archived' => true,
                'id' => $course->id,
            ],
        ]);
    }
}
