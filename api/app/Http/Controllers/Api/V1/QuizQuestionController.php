<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\QuizQuestionRequest;
use App\Http\Resources\Api\V1\QuizQuestionResource;
use App\Models\QuizQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class QuizQuestionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = QuizQuestion::query()->orderBy('created_at');

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if ($request->filled('chapter_slug')) {
            $query->where('chapter_slug', (string) $request->string('chapter_slug'));
        }

        if (! $request->is('api/v1/admin/*') || ! $request->boolean('include_drafts', true)) {
            $query->published();
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return QuizQuestionResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, QuizQuestion $quizQuestion): QuizQuestionResource
    {
        if (! $quizQuestion->published && ! $request->user()?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new QuizQuestionResource($quizQuestion);
    }

    public function store(QuizQuestionRequest $request): JsonResponse
    {
        $data = $request->validated();

        $question = QuizQuestion::create([
            'level_id' => $data['level_id'],
            'chapter_slug' => $data['chapter_slug'] ?? '',
            'question' => $data['question'],
            'options' => array_values($data['options']),
            'answer_index' => $data['answer_index'],
            'explanation' => $data['explanation'] ?? '',
            'is_calc' => $data['is_calc'] ?? false,
            'published' => $data['published'] ?? true,
            'created_by' => $request->user()?->id,
        ]);

        return (new QuizQuestionResource($question))
            ->response()
            ->setStatusCode(201);
    }

    public function update(QuizQuestionRequest $request, QuizQuestion $quizQuestion): QuizQuestionResource
    {
        $data = $request->validated();

        $quizQuestion->update([
            'level_id' => $data['level_id'],
            'chapter_slug' => $data['chapter_slug'] ?? '',
            'question' => $data['question'],
            'options' => array_values($data['options']),
            'answer_index' => $data['answer_index'],
            'explanation' => $data['explanation'] ?? '',
            'is_calc' => $data['is_calc'] ?? false,
            'published' => $data['published'] ?? $quizQuestion->published,
        ]);

        return new QuizQuestionResource($quizQuestion->refresh());
    }

    public function destroy(QuizQuestion $quizQuestion): JsonResponse
    {
        $quizQuestion->delete();

        return response()->json(['data' => ['deleted' => true]]);
    }
}
