<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->hasPermission('users.manage');
    }

    public function view(User $actor, User $target): bool
    {
        return $actor->id === $target->id || $actor->hasPermission('users.manage');
    }

    public function updateRoleOrPlan(User $actor, User $target): bool
    {
        return $actor->hasPermission('users.manage') && $actor->id !== $target->id;
    }
}
