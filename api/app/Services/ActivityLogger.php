<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class ActivityLogger
{
    /**
     * Journalise une action d'administration dans activity_logs.
     *
     * @param  array<string, mixed>  $properties
     */
    public function log(
        ?User $actor,
        string $action,
        ?Model $subject = null,
        string $description = '',
        array $properties = [],
        ?Request $request = null,
    ): ActivityLog {
        return ActivityLog::create([
            'actor_id' => $actor?->id,
            'action' => $action,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject ? (string) $subject->getKey() : null,
            'description' => $description,
            'properties' => $properties,
            'ip_address' => $request?->ip(),
            'user_agent' => $request ? substr((string) $request->userAgent(), 0, 255) : null,
        ]);
    }
}
