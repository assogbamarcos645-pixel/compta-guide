<?php

namespace Database\Seeders;

use App\Models\Answer;
use App\Models\Course;
use App\Models\Level;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Database\Seeder;

class OfficialQuizzesSeeder extends Seeder
{
    public function run(): void
    {
        $levels = Level::query()->get()->keyBy('code');
        $courses = Course::query()->get()->keyBy('level_id');
        $admin = User::query()->where('role', 'super_admin')->first();

        $specs = [
            [
                'level' => 'l1',
                'slug' => 'quiz-officiel-l1-syscohada',
                'title' => 'Quiz Officiel L1 — Comptabilité Générale I (SYSCOHADA)',
                'description' => 'Évaluation officielle de 10 questions corrigées côté serveur sur le bilan, la partie double, les factures, la TVA et les effets de commerce.',
                'duration_minutes' => 15,
                'passing_score' => 60,
            ],
            [
                'level' => 'l2',
                'slug' => 'quiz-officiel-l2-inventaire',
                'title' => 'Quiz Officiel L2 — Travaux d\'Inventaire & Opérations Spécifiques',
                'description' => 'Évaluation officielle de 10 questions corrigées côté serveur sur les amortissements, dépréciations, régularisations, cessions et paie.',
                'duration_minutes' => 15,
                'passing_score' => 60,
            ],
            [
                'level' => 'l3',
                'slug' => 'quiz-officiel-l3-societes-finance',
                'title' => 'Quiz Officiel L3 — Comptabilité des Sociétés & Analyse Financière',
                'description' => 'Évaluation officielle de 10 questions corrigées côté serveur sur les SA/SARL (AUSCGIE), SIG, CAFG, FRNG, BFR et TFT.',
                'duration_minutes' => 15,
                'passing_score' => 60,
            ],
        ];

        foreach ($specs as $spec) {
            $level = $levels->get($spec['level']);
            if (! $level) {
                continue;
            }
            $course = $courses->get($level->id);

            $quiz = Quiz::query()->updateOrCreate(
                ['slug' => $spec['slug']],
                [
                    'level_id' => $level->id,
                    'course_id' => $course?->id,
                    'title' => $spec['title'],
                    'description' => $spec['description'],
                    'duration_minutes' => $spec['duration_minutes'],
                    'passing_score' => $spec['passing_score'],
                    'status' => Quiz::STATUS_PUBLISHED,
                    'published_at' => now(),
                    'created_by' => $admin?->id,
                ]
            );

            // Idempotence : ne recrée pas les questions si déjà présentes
            if ($quiz->questions()->count() > 0) {
                continue;
            }

            $sourceQuestions = QuizQuestion::query()
                ->where('level_id', $spec['level'])
                ->where('published', true)
                ->orderBy('id')
                ->limit(10)
                ->get();

            foreach ($sourceQuestions as $idx => $src) {
                $options = is_array($src->options) ? $src->options : [];
                if (count($options) < 2) {
                    continue;
                }

                $q = Question::create([
                    'quiz_id' => $quiz->id,
                    'position' => $idx + 1,
                    'type' => $src->is_calc ? 'calc' : 'mcq',
                    'prompt' => $src->question,
                    'explanation' => $src->explanation,
                    'points' => 2,
                    'status' => 'published',
                ]);

                foreach ($options as $aIdx => $optLabel) {
                    Answer::create([
                        'question_id' => $q->id,
                        'position' => $aIdx + 1,
                        'label' => (string) $optLabel,
                        'is_correct' => ((int) $aIdx === (int) $src->answer_index),
                    ]);
                }
            }
        }
    }
}
