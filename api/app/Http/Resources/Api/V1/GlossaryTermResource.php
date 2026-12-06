<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\GlossaryTerm
 */
class GlossaryTermResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'level_id' => $this->level_id,
            'category_id' => $this->category_id,
            'term' => $this->term,
            'slug' => $this->slug,
            'account_ref' => $this->account_ref,
            'definition' => $this->definition,
            'example' => $this->example,
            'published' => $this->published,
            'status' => $this->status ?? ($this->published ? 'published' : 'draft'),
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'slug' => $this->category->slug,
                'name' => $this->category->name,
            ] : null),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
