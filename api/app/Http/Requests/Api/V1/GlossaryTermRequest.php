<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Chapter;
use App\Models\GlossaryTerm;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GlossaryTermRequest extends FormRequest
{
    public function authorize(): bool
    {
        $term = $this->route('glossary_term') ?? $this->route('glossaryTerm');

        return $term instanceof GlossaryTerm
            ? (bool) $this->user()?->hasPermission('glossaire.update')
            : (bool) $this->user()?->hasPermission('glossaire.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $term = $this->route('glossary_term') ?? $this->route('glossaryTerm');
        $isPatch = $term instanceof GlossaryTerm && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        $levelId = (string) $this->input('level_id', $term instanceof GlossaryTerm ? $term->level_id : 'l1');

        return [
            'level_id' => ['nullable', 'string', Rule::in(Chapter::LEVELS)],
            'category_id' => ['nullable', 'uuid', 'exists:categories,id'],
            'term' => [
                $req,
                'string',
                'min:2',
                'max:160',
                Rule::unique('glossary_terms', 'term')
                    ->where('level_id', $levelId)
                    ->ignore($term instanceof GlossaryTerm ? $term->id : null),
            ],
            'slug' => [
                'nullable',
                'string',
                'max:160',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('glossary_terms', 'slug')
                    ->where('level_id', $levelId)
                    ->ignore($term instanceof GlossaryTerm ? $term->id : null),
            ],
            'account_ref' => ['nullable', 'string', 'max:40'],
            'definition' => [$req, 'string', 'min:5', 'max:2000'],
            'example' => ['nullable', 'string', 'max:2000'],
            'published' => ['nullable', 'boolean'],
            'status' => ['nullable', 'string', Rule::in([
                GlossaryTerm::STATUS_DRAFT,
                GlossaryTerm::STATUS_PUBLISHED,
                GlossaryTerm::STATUS_ARCHIVED,
            ])],
        ];
    }
}
