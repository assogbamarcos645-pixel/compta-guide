<?php

namespace App\Services;

use App\Models\Question;
use App\Models\Quiz;

class QuizEvaluationService
{
    /**
     * Calcule côté serveur le score et la correction détaillée d'une soumission de quiz.
     *
     * @param  array<int, array<string, mixed>>  $submittedAnswers
     * @return array<string, mixed>
     */
    public function evaluate(Quiz $quiz, array $submittedAnswers): array
    {
        $quiz->load(['questions' => static fn ($q) => $q->published()->orderBy('position')->with('answers')]);

        $byQuestion = [];
        foreach ($submittedAnswers as $item) {
            $byQuestion[(string) $item['question_id']] = $item;
        }

        $score = 0;
        $maxScore = 0;
        $results = [];

        foreach ($quiz->questions as $question) {
            $points = max(1, (int) $question->points);
            $maxScore += $points;

            $submission = $byQuestion[$question->id] ?? null;
            $isCorrect = $this->isQuestionCorrect($question, $submission);
            $earned = $isCorrect ? $points : 0;
            $score += $earned;

            $results[] = [
                'question_id' => $question->id,
                'type' => $question->type,
                'correct' => $isCorrect,
                'earned_points' => $earned,
                'max_points' => $points,
                'correct_answers' => $question->answers
                    ->where('is_correct', true)
                    ->values()
                    ->map(static fn ($a): array => ['id' => $a->id, 'label' => $a->label])
                    ->all(),
                'explanation' => $question->explanation,
            ];
        }

        $percentage = $maxScore > 0 ? (int) round(($score / $maxScore) * 100) : 0;

        return [
            'quiz_id' => $quiz->id,
            'slug' => $quiz->slug,
            'score' => $score,
            'max_score' => $maxScore,
            'percentage' => $percentage,
            'passing_score' => $quiz->passing_score,
            'passed' => $percentage >= $quiz->passing_score,
            'results' => $results,
        ];
    }

    /**
     * @param  array<string, mixed>|null  $submission
     */
    private function isQuestionCorrect(Question $question, ?array $submission): bool
    {
        if (! $submission) {
            return false;
        }

        $correctAnswers = $question->answers->where('is_correct', true);
        if ($correctAnswers->isEmpty()) {
            return false;
        }

        if (in_array($question->type, ['direct', 'calc'], true)) {
            $raw = $this->normalizeText((string) ($submission['text'] ?? ''), $question->type === 'calc');
            if ($raw === '') {
                return false;
            }

            foreach ($correctAnswers as $ans) {
                if ($this->normalizeText($ans->label, $question->type === 'calc') === $raw) {
                    return true;
                }
            }

            return false;
        }

        // mcq / true_false
        $expectedIds = $correctAnswers->pluck('id')->sort()->values()->all();
        $givenIds = [];

        if (! empty($submission['answer_ids']) && is_array($submission['answer_ids'])) {
            $givenIds = array_values(array_unique(array_map('strval', $submission['answer_ids'])));
        } elseif (! empty($submission['answer_id'])) {
            $givenIds = [(string) $submission['answer_id']];
        }

        sort($givenIds);

        return $givenIds === $expectedIds;
    }

    private function normalizeText(string $value, bool $numeric): string
    {
        $clean = mb_strtolower(trim($value));
        $clean = preg_replace('/\s+/', $numeric ? '' : ' ', $clean) ?? $clean;
        if ($numeric) {
            $clean = str_replace(',', '.', $clean);
        }

        return $clean;
    }
}
