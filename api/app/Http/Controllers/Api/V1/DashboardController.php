<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ActivityLogResource;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();

        // 1 seule requête SQL agrégée (UNION ALL) pour toutes les tables de contenus + médias
        $rows = DB::select("
            SELECT 'courses' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM courses WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'chapters' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM chapters WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'exercises' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM exercises WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'quizzes' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM quizzes WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'fiches' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM fiches WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'glossary' AS grp, status AS key_col, COUNT(*) AS cnt, 0 AS extra FROM glossary_terms WHERE deleted_at IS NULL GROUP BY status
            UNION ALL
            SELECT 'media' AS grp, 'total' AS key_col, COUNT(*) AS cnt, COALESCE(SUM(size_bytes), 0) AS extra FROM media WHERE deleted_at IS NULL
        ");

        $buckets = [];
        foreach (['courses', 'chapters', 'exercises', 'quizzes', 'fiches', 'glossary'] as $name) {
            $buckets[$name] = ['total' => 0, 'published' => 0, 'draft' => 0, 'archived' => 0];
        }
        $media = ['total' => 0, 'total_bytes' => 0];

        foreach ($rows as $r) {
            $grp = (string) $r->grp;
            $key = (string) ($r->key_col ?? '');
            $cnt = (int) $r->cnt;
            if ($grp === 'media') {
                $media['total'] = $cnt;
                $media['total_bytes'] = (int) $r->extra;
            } elseif (isset($buckets[$grp])) {
                $buckets[$grp]['total'] += $cnt;
                if (array_key_exists($key, $buckets[$grp])) {
                    $buckets[$grp][$key] = $cnt;
                }
            }
        }

        $usersStats = null;
        if ($user && $user->hasPermission('users.manage')) {
            $rolesBreakdown = User::query()
                ->select('role', DB::raw('COUNT(*) as aggregate'))
                ->groupBy('role')
                ->pluck('aggregate', 'role')
                ->map(static fn ($v): int => (int) $v)
                ->all();

            $usersStats = [
                'total' => array_sum($rolesBreakdown),
                'by_role' => $rolesBreakdown,
            ];
        }

        $recentActivity = null;
        if ($user && $user->hasPermission('logs.view')) {
            $logs = ActivityLog::query()
                ->with(['actor'])
                ->latest('created_at')
                ->limit(8)
                ->get();

            $recentActivity = ActivityLogResource::collection($logs)->resolve($request);
        }

        return response()->json([
            'data' => [
                'api_status' => 'ok',
                'generated_at' => now()->toIso8601String(),
                'courses' => $buckets['courses'],
                'chapters' => $buckets['chapters'],
                'exercises' => $buckets['exercises'],
                'quizzes' => $buckets['quizzes'],
                'fiches' => $buckets['fiches'],
                'glossary' => $buckets['glossary'],
                'media' => $media,
                'users' => $usersStats,
                'recent_activity' => $recentActivity,
            ],
        ]);
    }
}
