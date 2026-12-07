<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ChapterResource;
use App\Http\Resources\Api\V1\ExerciseResource;
use App\Http\Resources\Api\V1\GlossaryTermResource;
use App\Http\Resources\Api\V1\QuizQuestionResource;
use App\Models\Chapter;
use App\Models\Exercise;
use App\Models\GlossaryTerm;
use App\Models\QuizQuestion;
use Illuminate\Http\JsonResponse;

class LevelBundleController extends Controller
{
    public function __invoke(string $level): JsonResponse
    {
        if (! in_array($level, Chapter::LEVELS, true)) {
            abort(404);
        }

        $chapters = Chapter::query()->forLevel($level)->published()->orderBy('position')->get();
        $exercises = Exercise::query()->forLevel($level)->published()->orderBy('position')->get();
        $questions = QuizQuestion::query()->forLevel($level)->published()->orderBy('created_at')->get();
        $glossary = GlossaryTerm::query()->forLevel($level)->published()->orderBy('term')->get();

        return response()->json([
            'data' => [
                'level_id' => $level,
                'chapters' => ChapterResource::collection($chapters),
                'exercises' => ExerciseResource::collection($exercises),
                'quiz_questions' => QuizQuestionResource::collection($questions),
                'glossary_terms' => GlossaryTermResource::collection($glossary),
            ],
            'meta' => [
                'counts' => [
                    'chapters' => $chapters->count(),
                    'exercises' => $exercises->count(),
                    'quiz_questions' => $questions->count(),
                    'glossary_terms' => $glossary->count(),
                ],
                'generated_at' => now()->toIso8601String(),
            ],
        ])->header('X-API-Version', 'v1')
            ->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    }
}
