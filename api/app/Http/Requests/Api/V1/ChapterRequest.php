<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Chapter;
use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChapterRequest extends FormRequest
{
    public function authorize(): bool
    {
        $chapter = $this->route('chapter');

        return $chapter instanceof Chapter
            ? (bool) $this->user()?->hasPermission('courses.update')
            : (bool) $this->user()?->hasPermission('courses.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $chapter = $this->route('chapter');
        $course = $this->route('course');
        $isPatch = $chapter instanceof Chapter && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        $defaultLevel = $course instanceof Course && $course->level
            ? $course->level->code
            : ($chapter instanceof Chapter ? $chapter->level_id : 'l1');
        $levelId = (string) $this->input('level_id', $defaultLevel);

        return [
            'level_id' => [$course instanceof Course ? 'nullable' : $req, 'string', Rule::in(Chapter::LEVELS)],
            'course_id' => ['nullable', 'uuid', 'exists:courses,id'],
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
            'title' => [$req, 'string', 'min:3', 'max:200'],
            'summary' => ['nullable', 'string', 'max:600'],
            'minutes' => ['nullable', 'integer', 'min:1', 'max:240'],
            'is_key' => ['nullable', 'boolean'],
            'content_html' => ['nullable', 'string'],
            'recap' => ['nullable', 'array'],
            'recap.*' => ['string', 'max:500'],
            'published' => ['nullable', 'boolean'],
            'status' => ['nullable', 'string', Rule::in([
                Chapter::STATUS_DRAFT,
                Chapter::STATUS_PUBLISHED,
                Chapter::STATUS_ARCHIVED,
            ])],
        ];
    }
}
