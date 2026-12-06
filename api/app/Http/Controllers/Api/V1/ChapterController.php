<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ChapterRequest;
use App\Http\Resources\Api\V1\ChapterResource;
use App\Models\Chapter;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ChapterController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Chapter::query()->orderBy('position')->orderBy('created_at');

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if (! $request->is('api/v1/admin/*') || ! $request->boolean('include_drafts', true)) {
            $query->published();
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)->orWhere('summary', 'like', $search);
            });
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return ChapterResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, Chapter $chapter): ChapterResource
    {
        if (! $chapter->published && ! $request->user()?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new ChapterResource($chapter);
    }

    public function store(ChapterRequest $request, HtmlSanitizer $sanitizer): JsonResponse
    {
        $data = $request->validated();

        $chapter = Chapter::create([
            'level_id' => $data['level_id'],
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'position' => $data['position'] ?? 0,
            'title' => $data['title'],
            'summary' => $data['summary'] ?? '',
            'minutes' => $data['minutes'] ?? 10,
            'is_key' => $data['is_key'] ?? false,
            'content_html' => $sanitizer->clean($data['content_html'] ?? ''),
            'recap' => $data['recap'] ?? [],
            'published' => $data['published'] ?? true,
            'created_by' => $request->user()?->id,
        ]);

        return (new ChapterResource($chapter))
            ->response()
            ->setStatusCode(201);
    }

    public function update(ChapterRequest $request, Chapter $chapter, HtmlSanitizer $sanitizer): ChapterResource
    {
        $data = $request->validated();

        $chapter->update([
            'level_id' => $data['level_id'],
            'slug' => $data['slug'] ?? $chapter->slug,
            'position' => $data['position'] ?? $chapter->position,
            'title' => $data['title'],
            'summary' => $data['summary'] ?? '',
            'minutes' => $data['minutes'] ?? $chapter->minutes,
            'is_key' => $data['is_key'] ?? false,
            'content_html' => $sanitizer->clean($data['content_html'] ?? ''),
            'recap' => $data['recap'] ?? [],
            'published' => $data['published'] ?? $chapter->published,
        ]);

        return new ChapterResource($chapter->refresh());
    }

    public function destroy(Chapter $chapter): JsonResponse
    {
        $chapter->delete();

        return response()->json(['data' => ['deleted' => true]]);
    }
}
