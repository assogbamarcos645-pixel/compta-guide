<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ChapterRequest;
use App\Http\Resources\Api\V1\ChapterResource;
use App\Models\Chapter;
use App\Models\Course;
use App\Services\ActivityLogger;
use App\Services\HtmlSanitizer;
use App\Support\ContentQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ChapterController extends Controller
{
    private const ALLOWED_SORTS = ['position', 'title', 'created_at', 'minutes'];

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Chapter::query();

        $isAdminRoute = $request->is('api/v1/admin/*');

        ContentQuery::applyLevelCode($query, $request);

        if ($request->filled('course_id')) {
            $query->where('course_id', (string) $request->string('course_id'));
        }

        if ($request->filled('category_id')) {
            $catId = trim((string) $request->string('category_id'));
            $query->whereHas('course', static fn ($q) => $q->where('category_id', $catId));
        }

        if ($request->filled('category')) {
            $catSlug = trim((string) $request->string('category'));
            $query->whereHas('course.category', static fn ($q) => $q->where('slug', $catSlug));
        }

        ContentQuery::applyVisibility($query, $request, $isAdminRoute, true);

        if (($term = ContentQuery::searchTerm($request)) !== null) {
            $search = '%'.$term.'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)->orWhere('summary', 'like', $search);
            });
        }

        ContentQuery::applySort($query, $request, self::ALLOWED_SORTS, 'position', 'asc', 'created_at', 'asc');

        $perPage = ContentQuery::perPage($request, 20);

        return ChapterResource::collection($query->paginate($perPage)->withQueryString());
    }

    public function show(Request $request, Chapter $chapter): ChapterResource
    {
        $user = $request->user('sanctum');
        if (! $chapter->published && ! $user?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new ChapterResource($chapter);
    }

    public function store(ChapterRequest $request, HtmlSanitizer $sanitizer): JsonResponse
    {
        return $this->persistNewChapter($request, $sanitizer, null);
    }

    public function storeForCourse(ChapterRequest $request, Course $course, HtmlSanitizer $sanitizer): JsonResponse
    {
        return $this->persistNewChapter($request, $sanitizer, $course);
    }

    public function update(ChapterRequest $request, Chapter $chapter, HtmlSanitizer $sanitizer): ChapterResource
    {
        $data = $request->validated();

        $patch = [];
        foreach (['level_id', 'course_id', 'slug', 'position', 'title', 'summary', 'minutes', 'is_key', 'recap'] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (array_key_exists('content_html', $data)) {
            $patch['content_html'] = $sanitizer->clean((string) ($data['content_html'] ?? ''));
        }

        if (array_key_exists('status', $data)) {
            $patch['status'] = $data['status'];
            $patch['published'] = $data['status'] === Chapter::STATUS_PUBLISHED;
        } elseif (array_key_exists('published', $data)) {
            $patch['published'] = (bool) $data['published'];
            $patch['status'] = $patch['published'] ? Chapter::STATUS_PUBLISHED : Chapter::STATUS_DRAFT;
        }

        if (($patch['published'] ?? false) && ! $chapter->published_at) {
            $patch['published_at'] = now();
        }

        $chapter->update($patch);

        $this->activityLogger->log(
            $request->user(),
            'chapters.updated',
            $chapter,
            "Mise à jour du chapitre {$chapter->title}",
            ['fields' => array_keys($patch)],
            $request,
        );

        return new ChapterResource($chapter->refresh());
    }

    public function destroy(Request $request, Chapter $chapter): JsonResponse
    {
        $chapter->update([
            'published' => false,
            'status' => Chapter::STATUS_ARCHIVED,
        ]);
        $chapter->delete();

        $this->activityLogger->log(
            $request->user(),
            'chapters.deleted',
            $chapter,
            "Archivage/suppression du chapitre {$chapter->title}",
            [],
            $request,
        );

        return response()->json(['data' => ['deleted' => true, 'archived' => true]]);
    }

    private function persistNewChapter(ChapterRequest $request, HtmlSanitizer $sanitizer, ?Course $course): JsonResponse
    {
        $data = $request->validated();

        $resolvedCourseId = $course?->id ?? ($data['course_id'] ?? null);
        $resolvedLevelId = $data['level_id']
            ?? ($course?->level?->code ?? 'l1');

        $published = array_key_exists('status', $data)
            ? $data['status'] === Chapter::STATUS_PUBLISHED
            : ($data['published'] ?? true);
        $status = $data['status'] ?? ($published ? Chapter::STATUS_PUBLISHED : Chapter::STATUS_DRAFT);

        $chapter = Chapter::create([
            'level_id' => $resolvedLevelId,
            'course_id' => $resolvedCourseId,
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'position' => $data['position'] ?? 0,
            'title' => $data['title'],
            'summary' => $data['summary'] ?? '',
            'minutes' => $data['minutes'] ?? 10,
            'is_key' => $data['is_key'] ?? false,
            'content_html' => $sanitizer->clean($data['content_html'] ?? ''),
            'recap' => $data['recap'] ?? [],
            'published' => $published,
            'status' => $status,
            'published_at' => $published ? now() : null,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log(
            $request->user(),
            'chapters.created',
            $chapter,
            "Création du chapitre {$chapter->title}",
            ['course_id' => $resolvedCourseId, 'slug' => $chapter->slug],
            $request,
        );

        return (new ChapterResource($chapter))
            ->response()
            ->setStatusCode(201);
    }
}
