<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\ActivityLogResource;
use App\Models\ActivityLog;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\GlossaryTerm;
use App\Models\Media;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();

        $coursesByStatus = $this->countByStatus(Course::class);
        $chaptersByStatus = $this->countByStatus(Chapter::class);
        $exercisesByStatus = $this->countByStatus(Exercise::class);
        $quizzesByStatus = $this->countByStatus(Quiz::class);
        $fichesByStatus = $this->countByStatus(Fiche::class);
        $glossaryByStatus = $this->countByStatus(GlossaryTerm::class);

        $mediaStats = Media::query()
            ->selectRaw('COUNT(*) as total_count, COALESCE(SUM(size_bytes), 0) as total_bytes')
            ->first();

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
                'courses' => $coursesByStatus,
                'chapters' => $chaptersByStatus,
                'exercises' => $exercisesByStatus,
                'quizzes' => $quizzesByStatus,
                'fiches' => $fichesByStatus,
                'glossary' => $glossaryByStatus,
                'media' => [
                    'total' => (int) ($mediaStats?->total_count ?? 0),
                    'total_bytes' => (int) ($mediaStats?->total_bytes ?? 0),
                ],
                'users' => $usersStats,
                'recent_activity' => $recentActivity,
            ],
        ]);
    }

    /**
     * Agrégation SQL légère GROUP BY status (1 seule requête par table).
     *
     * @param  class-string<\Illuminate\Database\Eloquent\Model>  $modelClass
     * @return array{total: int, published: int, draft: int, archived: int}
     */
    private function countByStatus(string $modelClass): array
    {
        $rows = $modelClass::query()
            ->select('status', DB::raw('COUNT(*) as aggregate'))
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $published = (int) ($rows['published'] ?? 0);
        $draft = (int) ($rows['draft'] ?? 0);
        $archived = (int) ($rows['archived'] ?? 0);
        $total = (int) $rows->sum();

        return [
            'total' => $total,
            'published' => $published,
            'draft' => $draft,
            'archived' => $archived,
        ];
    }
}
