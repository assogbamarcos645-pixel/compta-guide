<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\QuizQuestion
 */
class QuizQuestionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'level_id' => $this->level_id,
            'chapter_slug' => $this->chapter_slug,
            'question' => $this->question,
            'options' => $this->options ?? [],
            'answer_index' => $this->answer_index,
            'explanation' => $this->explanation,
            'is_calc' => $this->is_calc,
            'published' => $this->published,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
