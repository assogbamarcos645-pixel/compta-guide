<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        $course = $this->route('course');

        return $course instanceof Course
            ? (bool) $this->user()?->hasPermission('courses.update')
            : (bool) $this->user()?->hasPermission('courses.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $course = $this->route('course');
        $isUpdate = $course instanceof Course && $this->isMethod('PATCH');
        $req = $isUpdate ? 'sometimes' : 'required';

        return [
            'level_id' => [$req, 'uuid', 'exists:levels,id'],
            'category_id' => ['nullable', 'uuid', 'exists:categories,id'],
            'title' => [$req, 'string', 'min:3', 'max:200'],
            'slug' => [
                'nullable',
                'string',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('courses', 'slug')->ignore($course instanceof Course ? $course->id : null),
            ],
            'summary' => ['nullable', 'string', 'max:600'],
            'description' => ['nullable', 'string'],
            'content_html' => ['nullable', 'string'],
            'metadata' => ['nullable', 'array'],
            'position' => ['nullable', 'integer', 'min:0', 'max:999'],
            'status' => ['nullable', 'string', Rule::in([
                Course::STATUS_DRAFT,
                Course::STATUS_PUBLISHED,
                Course::STATUS_ARCHIVED,
            ])],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
