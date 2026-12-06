<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Chapter
 */
class ChapterResource extends JsonResource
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
            'summary' => $this->summary,
            'minutes' => $this->minutes,
            'is_key' => $this->is_key,
            'content_html' => $this->content_html,
            'recap' => $this->recap ?? [],
            'published' => $this->published,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
