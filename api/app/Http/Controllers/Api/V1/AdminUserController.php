<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\Role;
use App\Models\User;
use App\Services\ActivityLogger;
use App\Support\ContentQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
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

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:190', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:120'],
            'role' => ['sometimes', 'string', Rule::in(self::ALLOWED_ROLES)],
            'plan' => ['sometimes', 'string', Rule::in(self::ALLOWED_PLANS)],
            'pass_days' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:3650'],
            'premium_until' => ['sometimes', 'nullable', 'date'],
        ]);

        $role = $data['role'] ?? 'utilisateur';
        $plan = $data['plan'] ?? 'free';
        $passDays = isset($data['pass_days']) ? (int) $data['pass_days'] : null;

        if ($passDays !== null && $passDays > 0) {
            $plan = 'premium';
        }

        $premiumUntil = null;
        if ($plan === 'premium') {
            if (! empty($data['premium_until'])) {
                $premiumUntil = Carbon::parse((string) $data['premium_until']);
            } else {
                $days = ($passDays !== null && $passDays > 0) ? $passDays : 30;
                $premiumUntil = now()->addDays($days);
            }
        }

        $user = new User();
        $user->name = trim((string) $data['name']);
        $user->email = mb_strtolower(trim((string) $data['email']));
        $user->password = Hash::make((string) $data['password']);
        $user->role = $role;
        $user->plan = $plan;
        $user->premium_until = $premiumUntil;
        $user->save();

        $roleModel = Role::where('slug', $role)->first();
        if ($roleModel) {
            $user->roles()->sync([$roleModel->id]);
        }

        $this->activityLogger->log(
            $request->user(),
            'user.created',
            $user,
            "Utilisateur créé par l'administrateur : {$user->email}",
            [
                'role' => $user->role,
                'plan' => $user->plan,
                'premium_until' => $user->premium_until?->toIso8601String(),
            ],
            $request,
            'success',
        );

        return (new UserResource($user->fresh()->load(['roles'])))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, User $user): UserResource|JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'min:2', 'max:120'],
            'role' => ['sometimes', 'string', Rule::in(self::ALLOWED_ROLES)],
            'plan' => ['sometimes', 'string', Rule::in(self::ALLOWED_PLANS)],
            'pass_days' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:3650'],
            'premium_until' => ['sometimes', 'nullable', 'date'],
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
            'premium_until' => $user->premium_until?->toIso8601String(),
        ];

        if (array_key_exists('name', $data)) {
            $user->name = trim((string) $data['name']);
        }
        if (array_key_exists('role', $data)) {
            $user->role = $data['role'];
        }

        // Gestion du Laissez-passer (Pass Révision Examen & Tarifs PDF gratuits)
        $hasPassDays = array_key_exists('pass_days', $data) && $data['pass_days'] !== null;
        if ($hasPassDays) {
            $days = (int) $data['pass_days'];
            if ($days <= 0) {
                $user->plan = 'free';
                $user->premium_until = null;
            } else {
                $user->plan = 'premium';
                $user->premium_until = now()->addDays($days);
            }
        } elseif (array_key_exists('plan', $data)) {
            $user->plan = $data['plan'];
            if ($data['plan'] === 'free') {
                $user->premium_until = null;
            } elseif (! empty($data['premium_until'])) {
                $user->premium_until = Carbon::parse((string) $data['premium_until']);
            } elseif (! $user->premium_until || $user->premium_until->isPast()) {
                $user->premium_until = now()->addDays(30);
            }
        } elseif (array_key_exists('premium_until', $data)) {
            $user->premium_until = $data['premium_until'] ? Carbon::parse((string) $data['premium_until']) : null;
            $user->plan = ($user->premium_until && $user->premium_until->isFuture()) ? 'premium' : 'free';
        }

        $user->save();

        if (array_key_exists('role', $data)) {
            $roleModel = Role::where('slug', $data['role'])->first();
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
            'premium_until' => $user->premium_until?->toIso8601String(),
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
