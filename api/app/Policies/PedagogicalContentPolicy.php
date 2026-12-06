<?php

namespace App\Policies;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\GlossaryTerm;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class PedagogicalContentPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Model $content): bool
    {
        $isPublished = (bool) $content->getAttribute('published')
            || $content->getAttribute('status') === 'published';

        if ($isPublished) {
            return true;
        }

        return (bool) $user?->hasPermission($this->prefixFor($content).'.view')
            && (bool) $user?->isTeacherOrAdmin();
    }

    public function create(User $user, string $modelClass): bool
    {
        return $user->hasPermission($this->prefixForClass($modelClass).'.create');
    }

    public function update(User $user, Model $content): bool
    {
        return $user->hasPermission($this->prefixFor($content).'.update');
    }

    public function delete(User $user, Model $content): bool
    {
        return $user->hasPermission($this->prefixFor($content).'.delete');
    }

    private function prefixFor(Model $content): string
    {
        return $this->prefixForClass($content::class);
    }

    private function prefixForClass(string $modelClass): string
    {
        return match ($modelClass) {
            Course::class, Chapter::class => 'courses',
            Exercise::class => 'exercises',
            Quiz::class, Question::class, QuizQuestion::class => 'quizzes',
            Fiche::class => 'fiches',
            GlossaryTerm::class => 'glossaire',
            default => 'courses',
        };
    }
}
