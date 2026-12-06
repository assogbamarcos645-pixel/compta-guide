<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Exercise
 */
class ExerciseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'level_id' => $this->level_id,
            'slug' => $this->slug,
            'position' => $this->position,
            'title' => $this->title,
            'type' => $this->type,
            'chapter_slug' => $this->chapter_slug,
            'difficulty' => $this->difficulty,
            'source' => $this->source,
            'context' => $this->context,
            'payload' => $this->payload ?? (object) [],
            'published' => $this->published,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
