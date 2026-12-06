<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttachMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission('media.manage');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'resource_type' => ['nullable', 'string', Rule::in(['course', 'chapter', 'fiche', 'exercise']), 'required_with:resource_id'],
            'resource_id' => ['nullable', 'uuid', 'required_with:resource_type'],
        ];
    }
}
