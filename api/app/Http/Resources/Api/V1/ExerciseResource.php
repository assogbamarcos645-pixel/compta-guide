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
        $user = $request->user('sanctum') ?? $request->user();
        $showCorrection = $request->is('api/v1/admin/*') || $this->canViewCorrection($user);

        return [
            'id' => $this->id,
            'level_id' => $this->level_id,
            'course_id' => $this->course_id,
            'chapter_id' => $this->chapter_id,
            'category_id' => $this->category_id,
            'slug' => $this->slug,
            'position' => $this->position,
            'title' => $this->title,
            'type' => $this->type,
            'chapter_slug' => $this->chapter_slug,
            'difficulty' => $this->difficulty,
            'source' => $this->source,
            'context' => $this->context,
            'statement_html' => $this->statement_html,
            'correction_public' => (bool) $this->correction_public,
            'correction_available' => $showCorrection && trim((string) $this->correction_html) !== '',
            'correction_html' => $this->when($showCorrection, $this->correction_html),
            'payload' => $this->payload ?? (object) [],
            'published' => $this->published,
            'status' => $this->status ?? ($this->published ? 'published' : 'draft'),
            'published_at' => $this->published_at?->toIso8601String(),
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'slug' => $this->category->slug,
                'name' => $this->category->name,
            ] : null),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
