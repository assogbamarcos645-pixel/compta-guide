<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\ContentQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    private const ALLOWED_ROLES = ['super_admin', 'admin_contenu', 'editeur', 'utilisateur', 'admin', 'teacher', 'student'];
    private const ALLOWED_PLANS = ['free', 'premium'];

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = User::query()->with(['roles']);

        if ($request->filled('role')) {
            $query->where('role', trim((string) $request->string('role')));
        }

        if (($term = ContentQuery::searchTerm($request)) !== null) {
            $search = '%'.$term.'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('name', 'like', $search)->orWhere('email', 'like', $search);
            });
        }

        $query->orderBy('created_at', 'desc');
        $perPage = ContentQuery::perPage($request, 20);

        return UserResource::collection($query->paginate($perPage)->withQueryString());
    }

    public function update(Request $request, User $user): UserResource|JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'min:2', 'max:120'],
            'role' => ['sometimes', 'string', Rule::in(self::ALLOWED_ROLES)],
            'plan' => ['sometimes', 'string', Rule::in(self::ALLOWED_PLANS)],
        ]);

        // Empêcher un super_admin de se rétrograder lui-même accidentellement
        if (isset($data['role']) && $request->user()?->id === $user->id && $data['role'] !== $user->role) {
            $this->activityLogger->log(
                $request->user(),
                'user.update_denied',
                $user,
                'Tentative de modification de son propre rôle refusée.',
                ['attempted_role' => $data['role']],
                $request,
                'failure',
            );

            return response()->json([
                'error' => [
                    'code' => 'SELF_ROLE_CHANGE_FORBIDDEN',
                    'message' => 'Vous ne pouvez pas modifier votre propre rôle.',
                ],
            ], 422);
        }

        $before = [
            'name' => $user->name,
            'role' => $user->role,
            'plan' => $user->plan,
        ];

        if (array_key_exists('name', $data)) {
            $user->name = $data['name'];
        }
        if (array_key_exists('role', $data)) {
            $user->role = $data['role'];
        }
        if (array_key_exists('plan', $data)) {
            $user->plan = $data['plan'];
        }
        $user->save();

        if (array_key_exists('role', $data)) {
            $roleModel = \App\Models\Role::where('slug', $data['role'])->first();
            if ($roleModel) {
                $user->roles()->sync([$roleModel->id]);
            }
            // Révoque immédiatement les tokens actifs si le rôle a changé (évite la persistance d'anciens droits)
            if ($before['role'] !== $user->role) {
                $user->tokens()->delete();
            }
        }

        $after = [
            'name' => $user->name,
            'role' => $user->role,
            'plan' => $user->plan,
        ];

        $this->activityLogger->log(
            $request->user(),
            'user.updated',
            $user,
            "Utilisateur modifié : {$user->email}",
            [
                'before' => $before,
                'after' => $after,
            ],
            $request,
            'success',
        );

        return new UserResource($user->fresh()->load(['roles']));
    }
}
