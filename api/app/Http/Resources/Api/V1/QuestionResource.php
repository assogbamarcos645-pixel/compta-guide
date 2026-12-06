<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Question
 */
class QuestionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isAdmin = $request->is('api/v1/admin/*');

        return [
            'id' => $this->id,
            'quiz_id' => $this->quiz_id,
            'position' => $this->position,
            'type' => $this->type,
            'prompt' => $this->prompt,
            'points' => $this->points,
            'status' => $this->status,
            'explanation' => $this->when($isAdmin, $this->explanation),
            'answers' => AnswerResource::collection($this->whenLoaded('answers')),
        ];
    }
}
