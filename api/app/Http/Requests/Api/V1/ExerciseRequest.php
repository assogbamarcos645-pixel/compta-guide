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
        $exercise = $this->route('exercise');

        return $exercise instanceof Exercise
            ? (bool) $this->user()?->hasPermission('exercises.update')
            : (bool) $this->user()?->hasPermission('exercises.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $exercise = $this->route('exercise');
        $isPatch = $exercise instanceof Exercise && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        $levelId = (string) $this->input('level_id', $exercise instanceof Exercise ? $exercise->level_id : 'l1');

        return [
            'level_id' => [$req, 'string', Rule::in(Chapter::LEVELS)],
            'course_id' => ['nullable', 'uuid', 'exists:courses,id'],
            'chapter_id' => ['nullable', 'uuid', 'exists:chapters,id'],
            'category_id' => ['nullable', 'uuid', 'exists:categories,id'],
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
            'title' => [$req, 'string', 'min:3', 'max:200'],
            'type' => [$req, 'string', Rule::in(Exercise::TYPES)],
            'chapter_slug' => ['nullable', 'string', 'max:100'],
            'difficulty' => ['nullable', 'string', 'max:40'],
            'source' => ['nullable', 'string', 'max:160'],
            'context' => ['nullable', 'string'],
            'statement_html' => ['nullable', 'string'],
            'correction_html' => ['nullable', 'string'],
            'correction_public' => ['nullable', 'boolean'],
            'payload' => ['nullable', 'array'],
            'published' => ['nullable', 'boolean'],
            'status' => ['nullable', 'string', Rule::in([
                Exercise::STATUS_DRAFT,
                Exercise::STATUS_PUBLISHED,
                Exercise::STATUS_ARCHIVED,
            ])],
        ];
    }
}
