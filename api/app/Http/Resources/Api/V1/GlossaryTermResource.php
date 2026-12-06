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
            'term' => $this->term,
            'account_ref' => $this->account_ref,
            'definition' => $this->definition,
            'published' => $this->published,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
