<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Fiche;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FicheRequest extends FormRequest
{
    public function authorize(): bool
    {
        $fiche = $this->route('fiche');

        return $fiche instanceof Fiche
            ? (bool) $this->user()?->hasPermission('fiches.update')
            : (bool) $this->user()?->hasPermission('fiches.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $fiche = $this->route('fiche');
        $isPatch = $fiche instanceof Fiche && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        return [
            'level_id' => ['nullable', 'uuid', 'exists:levels,id'],
            'course_id' => ['nullable', 'uuid', 'exists:courses,id'],
            'chapter_id' => ['nullable', 'uuid', 'exists:chapters,id'],
            'category_id' => ['nullable', 'uuid', 'exists:categories,id'],
            'title' => [$req, 'string', 'min:3', 'max:200'],
            'slug' => [
                'nullable',
                'string',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('fiches', 'slug')->ignore($fiche instanceof Fiche ? $fiche->id : null),
            ],
            'summary' => ['nullable', 'string', 'max:600'],
            'description' => ['nullable', 'string', 'max:2000'],
            'content_html' => ['nullable', 'string'],
            'key_points' => ['nullable', 'array'],
            'key_points.*' => ['string', 'max:500'],
            'position' => ['nullable', 'integer', 'min:0', 'max:999'],
            'status' => ['nullable', 'string', Rule::in([
                Fiche::STATUS_DRAFT,
                Fiche::STATUS_PUBLISHED,
                Fiche::STATUS_ARCHIVED,
            ])],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
