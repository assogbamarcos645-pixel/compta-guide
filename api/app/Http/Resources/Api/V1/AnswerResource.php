<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Answer
 */
class AnswerResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isAdmin = $request->is('api/v1/admin/*');

        return [
            'id' => $this->id,
            'position' => $this->position,
            'label' => $this->label,
            'is_correct' => $this->when($isAdmin, (bool) $this->is_correct),
        ];
    }
}
