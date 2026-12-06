<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Chapter;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QuizQuestionRequest extends FormRequest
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
        $optionCount = is_array($this->input('options')) ? count($this->input('options')) : 4;
        $maxIndex = max(0, $optionCount - 1);

        return [
            'level_id' => ['required', 'string', Rule::in(Chapter::LEVELS)],
            'chapter_slug' => ['nullable', 'string', 'max:100'],
            'question' => ['required', 'string', 'min:5', 'max:1000'],
            'options' => ['required', 'array', 'min:2', 'max:6'],
            'options.*' => ['required', 'string', 'max:400'],
            'answer_index' => ['required', 'integer', 'min:0', 'max:'.$maxIndex],
            'explanation' => ['nullable', 'string', 'max:1500'],
            'is_calc' => ['nullable', 'boolean'],
            'published' => ['nullable', 'boolean'],
        ];
    }
}
