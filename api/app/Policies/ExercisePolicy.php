<?php

namespace App\Policies;

use App\Models\Exercise;
use App\Models\User;

class ExercisePolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Exercise $exercise): bool
    {
        if ($exercise->published) {
            return true;
        }

        return (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('exercises.view'));
    }

    public function viewCorrection(?User $user, Exercise $exercise): bool
    {
        return $exercise->canViewCorrection($user);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission('exercises.create');
    }

    public function update(User $user, Exercise $exercise): bool
    {
        return $user->hasPermission('exercises.update');
    }

    public function delete(User $user, Exercise $exercise): bool
    {
        return $user->hasPermission('exercises.delete');
    }
}
