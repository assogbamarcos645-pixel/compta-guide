<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ExerciseRequest;
use App\Http\Resources\Api\V1\ExerciseResource;
use App\Models\Exercise;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ExerciseController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Exercise::query()->orderBy('position')->orderBy('created_at');

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if ($request->filled('type')) {
            $query->where('type', (string) $request->string('type'));
        }

        if (! $request->is('api/v1/admin/*') || ! $request->boolean('include_drafts', true)) {
            $query->published();
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return ExerciseResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, Exercise $exercise): ExerciseResource
    {
        if (! $exercise->published && ! $request->user()?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new ExerciseResource($exercise);
    }

    public function store(ExerciseRequest $request): JsonResponse
    {
        $data = $request->validated();

        $exercise = Exercise::create([
            'level_id' => $data['level_id'],
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'position' => $data['position'] ?? 0,
            'title' => $data['title'],
            'type' => $data['type'],
            'chapter_slug' => $data['chapter_slug'] ?? '',
            'difficulty' => $data['difficulty'] ?? 'Intermédiaire',
            'source' => $data['source'] ?? '',
            'context' => $data['context'] ?? '',
            'payload' => $data['payload'] ?? [],
            'published' => $data['published'] ?? true,
            'created_by' => $request->user()?->id,
        ]);

        return (new ExerciseResource($exercise))
            ->response()
            ->setStatusCode(201);
    }

    public function update(ExerciseRequest $request, Exercise $exercise): ExerciseResource
    {
        $data = $request->validated();

        $exercise->update([
            'level_id' => $data['level_id'],
            'slug' => $data['slug'] ?? $exercise->slug,
            'position' => $data['position'] ?? $exercise->position,
            'title' => $data['title'],
            'type' => $data['type'],
            'chapter_slug' => $data['chapter_slug'] ?? '',
            'difficulty' => $data['difficulty'] ?? $exercise->difficulty,
            'source' => $data['source'] ?? '',
            'context' => $data['context'] ?? '',
            'payload' => $data['payload'] ?? [],
            'published' => $data['published'] ?? $exercise->published,
        ]);

        return new ExerciseResource($exercise->refresh());
    }

    public function destroy(Exercise $exercise): JsonResponse
    {
        $exercise->delete();

        return response()->json(['data' => ['deleted' => true]]);
    }
}
