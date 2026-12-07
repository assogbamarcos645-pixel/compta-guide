<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ActivityLogResource;
use App\Models\ActivityLog;
use App\Support\ContentQuery;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ActivityLogController extends Controller
{
    private const ALLOWED_SORTS = ['created_at', 'action'];

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = ActivityLog::query()->with(['actor']);

        if ($request->filled('actor_id')) {
            $query->where('actor_id', trim((string) $request->string('actor_id')));
        }

        if ($request->filled('action')) {
            $action = trim((string) $request->string('action'));
            $query->where('action', 'like', $action.'%');
        }

        if ($request->filled('resource_type')) {
            $class = ActivityLogResource::resolveSubjectClass((string) $request->string('resource_type'));
            if ($class !== null) {
                $query->where('subject_type', $class);
            }
        }

        if ($request->filled('resource_id')) {
            $query->where('subject_id', trim((string) $request->string('resource_id')));
        }

        if ($request->filled('result')) {
            $result = strtolower(trim((string) $request->string('result')));
            if (in_array($result, ['success', 'failure'], true)) {
                if ($result === 'success') {
                    $query->where(static function ($q): void {
                        $q->where('properties->result', 'success')
                            ->orWhereNull('properties->result');
                    });
                } else {
                    $query->where('properties->result', 'failure');
                }
            }
        }

        if ($request->filled('date_from')) {
            $query->where('created_at', '>=', (string) $request->string('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->where('created_at', '<=', (string) $request->string('date_to'));
        }

        if (($term = ContentQuery::searchTerm($request)) !== null) {
            $search = '%'.$term.'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('action', 'like', $search)
                    ->orWhere('description', 'like', $search)
                    ->orWhere('subject_id', 'like', $search)
                    ->orWhere('ip_address', 'like', $search)
                    ->orWhereHas('actor', static function ($aq) use ($search): void {
                        $aq->where('name', 'like', $search)
                            ->orWhere('email', 'like', $search);
                    });
            });
        }

        ContentQuery::applySort($query, $request, self::ALLOWED_SORTS, 'created_at', 'desc', 'created_at', 'desc');
        $perPage = ContentQuery::perPage($request, 20);

        return ActivityLogResource::collection($query->paginate($perPage)->withQueryString());
    }

    public function show(ActivityLog $activityLog): ActivityLogResource
    {
        $activityLog->load(['actor']);

        return new ActivityLogResource($activityLog);
    }
}
