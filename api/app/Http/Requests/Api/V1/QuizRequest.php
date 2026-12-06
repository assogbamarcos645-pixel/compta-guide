<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Quiz;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        $quiz = $this->route('quiz');

        return $quiz instanceof Quiz
            ? (bool) $this->user()?->hasPermission('quizzes.update')
            : (bool) $this->user()?->hasPermission('quizzes.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $quiz = $this->route('quiz');
        $isPatch = $quiz instanceof Quiz && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        return [
            'level_id' => ['nullable', 'uuid', 'exists:levels,id'],
            'course_id' => ['nullable', 'uuid', 'exists:courses,id'],
            'chapter_id' => ['nullable', 'uuid', 'exists:chapters,id'],
            'title' => [$req, 'string', 'min:3', 'max:200'],
            'slug' => [
                'nullable',
                'string',
                'max:120',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('quizzes', 'slug')->ignore($quiz instanceof Quiz ? $quiz->id : null),
            ],
            'description' => ['nullable', 'string', 'max:1500'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:240'],
            'passing_score' => ['nullable', 'integer', 'min:0', 'max:100'],
            'status' => ['nullable', 'string', Rule::in([
                Quiz::STATUS_DRAFT,
                Quiz::STATUS_PUBLISHED,
                Quiz::STATUS_ARCHIVED,
            ])],
        ];
    }
}
