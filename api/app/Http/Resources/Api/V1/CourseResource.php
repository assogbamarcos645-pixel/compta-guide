<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Course
 */
class CourseResource extends JsonResource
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
            'metadata' => $this->metadata ?? (object) [],
            'position' => $this->position,
            'status' => $this->status,
            'published_at' => $this->published_at?->toIso8601String(),
            'level_id' => $this->level_id,
            'category_id' => $this->category_id,
            'level' => $this->whenLoaded('level', fn () => [
                'id' => $this->level->id,
                'code' => $this->level->code,
                'short_name' => $this->level->short_name,
                'name' => $this->level->name,
            ]),
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'slug' => $this->category->slug,
                'name' => $this->category->name,
            ] : null),
            'chapters_count' => $this->whenCounted('chapters'),
            'chapters' => ChapterResource::collection($this->whenLoaded('chapters')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
