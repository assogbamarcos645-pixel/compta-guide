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
        return (bool) $this->user()?->isTeacherOrAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $term = $this->route('glossary_term') ?? $this->route('glossaryTerm');
        $levelId = (string) $this->input('level_id', $term instanceof GlossaryTerm ? $term->level_id : 'l1');

        return [
            'level_id' => ['required', 'string', Rule::in(Chapter::LEVELS)],
            'term' => [
                'required',
                'string',
                'min:2',
                'max:160',
                Rule::unique('glossary_terms', 'term')
                    ->where('level_id', $levelId)
                    ->ignore($term instanceof GlossaryTerm ? $term->id : null),
            ],
            'account_ref' => ['nullable', 'string', 'max:40'],
            'definition' => ['required', 'string', 'min:5', 'max:2000'],
            'published' => ['nullable', 'boolean'],
        ];
    }
}
