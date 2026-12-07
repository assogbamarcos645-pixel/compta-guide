<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class ActivityLogger
{
    /**
     * Journalise une action d'administration dans activity_logs avec
     * le résultat et les informations techniques minimales d'audit.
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
        string $result = 'success',
    ): ActivityLog {
        $req = $request ?? (app()->bound('request') ? request() : null);

        $enriched = array_merge([
            'result' => $result,
        ], $properties);

        if ($req instanceof Request) {
            $enriched['http_method'] = $enriched['http_method'] ?? $req->getMethod();
            $enriched['http_path'] = $enriched['http_path'] ?? '/'.ltrim($req->path(), '/');
        }

        return ActivityLog::create([
            'actor_id' => $actor?->id,
            'action' => $action,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject ? (string) $subject->getKey() : null,
            'description' => $description,
            'properties' => $enriched,
            'ip_address' => $req instanceof Request ? $req->ip() : null,
            'user_agent' => $req instanceof Request ? substr((string) $req->userAgent(), 0, 255) : null,
        ]);
    }
}
