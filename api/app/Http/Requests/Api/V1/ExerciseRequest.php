<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Chapter;
use App\Models\Exercise;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExerciseRequest extends FormRequest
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
        $exercise = $this->route('exercise');
        $levelId = (string) $this->input('level_id', $exercise instanceof Exercise ? $exercise->level_id : 'l1');

        return [
            'level_id' => ['required', 'string', Rule::in(Chapter::LEVELS)],
            'slug' => [
                'nullable',
                'string',
                'max:100',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('exercises', 'slug')
                    ->where('level_id', $levelId)
                    ->ignore($exercise instanceof Exercise ? $exercise->id : null),
            ],
            'position' => ['nullable', 'integer', 'min:0', 'max:999'],
            'title' => ['required', 'string', 'min:3', 'max:200'],
            'type' => ['required', 'string', Rule::in(Exercise::TYPES)],
            'chapter_slug' => ['nullable', 'string', 'max:100'],
            'difficulty' => ['nullable', 'string', 'max:40'],
            'source' => ['nullable', 'string', 'max:160'],
            'context' => ['nullable', 'string'],
            'payload' => ['nullable', 'array'],
            'published' => ['nullable', 'boolean'],
        ];
    }
}
