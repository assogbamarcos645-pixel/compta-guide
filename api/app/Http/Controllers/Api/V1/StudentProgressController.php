<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Chapter;
use App\Models\StudentProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentProgressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $rows = StudentProgress::query()
            ->where('user_id', $request->user()->id)
            ->get();

        $byLevel = [];
        foreach ($rows as $row) {
            $byLevel[$row->level_id] = [
                'level_id' => $row->level_id,
                'payload' => $row->payload ?? [],
                'updated_at' => $row->updated_at?->toIso8601String(),
            ];
        }

        return response()->json([
            'data' => $byLevel,
        ]);
    }

    public function upsert(Request $request, string $level): JsonResponse
    {
        if (! in_array($level, Chapter::LEVELS, true)) {
            return response()->json([
                'error' => [
                    'code' => 'VALIDATION_ERROR',
                    'message' => 'Niveau invalide (attendu : l1, l2 ou l3).',
                    'details' => ['level' => ['Le niveau doit être l1, l2 ou l3.']],
                ],
            ], 422);
        }

        $data = $request->validate([
            'payload' => ['required', 'array'],
        ]);

        // Protection anti-abus : limite la taille sérialisée à 200 Ko par niveau
        $encoded = json_encode($data['payload']);
        if ($encoded === false || strlen($encoded) > 204800) {
            return response()->json([
                'error' => [
                    'code' => 'VALIDATION_ERROR',
                    'message' => 'Données de progression trop volumineuses (max 200 Ko).',
                    'details' => ['payload' => ['Taille maximale de 200 Ko dépassée.']],
                ],
            ], 422);
        }

        $record = StudentProgress::query()->updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'level_id' => $level,
            ],
            [
                'payload' => $data['payload'],
            ],
        );

        return response()->json([
            'data' => [
                'level_id' => $record->level_id,
                'payload' => $record->payload ?? [],
                'updated_at' => $record->updated_at?->toIso8601String(),
            ],
        ]);
    }
}
