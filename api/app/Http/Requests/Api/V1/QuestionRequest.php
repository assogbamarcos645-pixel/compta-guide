<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Question;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class QuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $question = $this->route('question');

        return $question instanceof Question
            ? (bool) $this->user()?->hasPermission('quizzes.update')
            : (bool) $this->user()?->hasPermission('quizzes.create');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $question = $this->route('question');
        $isPatch = $question instanceof Question && $this->isMethod('PATCH');
        $req = $isPatch ? 'sometimes' : 'required';

        return [
            'position' => ['nullable', 'integer', 'min:0', 'max:999'],
            'type' => [$req, 'string', Rule::in(Question::TYPES)],
            'prompt' => [$req, 'string', 'min:3', 'max:1500'],
            'explanation' => ['nullable', 'string', 'max:2000'],
            'points' => ['nullable', 'integer', 'min:1', 'max:20'],
            'status' => ['nullable', 'string', Rule::in(['draft', 'published', 'archived'])],
            'answers' => [$req, 'array', 'min:1', 'max:8'],
            'answers.*.label' => ['required_with:answers', 'string', 'max:500'],
            'answers.*.is_correct' => ['required_with:answers', 'boolean'],
            'answers.*.position' => ['nullable', 'integer', 'min:0', 'max:99'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (! $this->has('answers') || ! is_array($this->input('answers'))) {
                    return;
                }

                $answers = $this->input('answers');
                $type = (string) $this->input('type', $this->route('question')?->type ?? 'mcq');
                $correctCount = count(array_filter($answers, static fn (array $a): bool => (bool) ($a['is_correct'] ?? false)));

                if ($correctCount < 1) {
                    $validator->errors()->add('answers', 'Au moins une réponse correcte doit être indiquée.');
                }

                if ($type === 'mcq' && count($answers) < 2) {
                    $validator->errors()->add('answers', 'Une question QCM doit comporter au moins 2 réponses.');
                }

                if ($type === 'true_false' && (count($answers) !== 2 || $correctCount !== 1)) {
                    $validator->errors()->add('answers', 'Une question Vrai/Faux doit comporter exactement 2 réponses dont 1 seule correcte.');
                }
            },
        ];
    }
}
