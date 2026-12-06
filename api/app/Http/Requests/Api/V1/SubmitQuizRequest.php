<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class SubmitQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'answers' => ['required', 'array'],
            'answers.*.question_id' => ['required', 'uuid'],
            'answers.*.answer_id' => ['nullable', 'uuid'],
            'answers.*.answer_ids' => ['nullable', 'array'],
            'answers.*.answer_ids.*' => ['uuid'],
            'answers.*.text' => ['nullable', 'string', 'max:500'],
        ];
    }
}
