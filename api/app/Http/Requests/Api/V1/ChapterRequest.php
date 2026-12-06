<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Chapter;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChapterRequest extends FormRequest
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
        $chapter = $this->route('chapter');
        $levelId = (string) $this->input('level_id', $chapter instanceof Chapter ? $chapter->level_id : 'l1');

        return [
            'level_id' => ['required', 'string', Rule::in(Chapter::LEVELS)],
            'slug' => [
                'nullable',
                'string',
                'max:100',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('chapters', 'slug')
                    ->where('level_id', $levelId)
                    ->ignore($chapter instanceof Chapter ? $chapter->id : null),
            ],
            'position' => ['nullable', 'integer', 'min:0', 'max:999'],
            'title' => ['required', 'string', 'min:3', 'max:200'],
            'summary' => ['nullable', 'string', 'max:600'],
            'minutes' => ['nullable', 'integer', 'min:1', 'max:240'],
            'is_key' => ['nullable', 'boolean'],
            'content_html' => ['nullable', 'string'],
            'recap' => ['nullable', 'array'],
            'recap.*' => ['string', 'max:500'],
            'published' => ['nullable', 'boolean'],
        ];
    }
}
