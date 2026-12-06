<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Fiche
 */
class FicheResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'summary' => $this->summary,
            'description' => $this->description,
            'content_html' => $this->content_html,
            'key_points' => $this->key_points ?? [],
            'position' => $this->position,
            'status' => $this->status,
            'published_at' => $this->published_at?->toIso8601String(),
            'level_id' => $this->level_id,
            'course_id' => $this->course_id,
            'chapter_id' => $this->chapter_id,
            'category_id' => $this->category_id,
            'level' => $this->whenLoaded('level', fn () => $this->level ? [
                'id' => $this->level->id,
                'code' => $this->level->code,
                'short_name' => $this->level->short_name,
            ] : null),
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'slug' => $this->category->slug,
                'name' => $this->category->name,
            ] : null),
            'media' => MediaResource::collection($this->whenLoaded('media')),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
