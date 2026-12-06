<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasApiTokens, Notifiable;

    // Rôles canoniques RBAC
    public const ROLE_SUPER_ADMIN = 'super_admin';
    public const ROLE_ADMIN_CONTENU = 'admin_contenu';
    public const ROLE_EDITEUR = 'editeur';
    public const ROLE_UTILISATEUR = 'utilisateur';

    // Alias rétrocompatibles
    public const ROLE_STUDENT = 'student';
    public const ROLE_TEACHER = 'teacher';
    public const ROLE_ADMIN = 'admin';

    /**
     * Matrice de permissions par défaut lorsque les tables permissions/roles ne sont pas encore seedées.
     *
     * @var array<string, list<string>>
     */
    public const DEFAULT_ROLE_PERMISSIONS = [
        self::ROLE_ADMIN_CONTENU => [
            'courses.view', 'courses.create', 'courses.update', 'courses.delete',
            'exercises.view', 'exercises.create', 'exercises.update', 'exercises.delete',
            'quizzes.view', 'quizzes.create', 'quizzes.update', 'quizzes.delete',
            'fiches.view', 'fiches.create', 'fiches.update', 'fiches.delete',
            'glossaire.view', 'glossaire.create', 'glossaire.update', 'glossaire.delete',
            'media.manage', 'logs.view',
        ],
        self::ROLE_TEACHER => [
            'courses.view', 'courses.create', 'courses.update', 'courses.delete',
            'exercises.view', 'exercises.create', 'exercises.update', 'exercises.delete',
            'quizzes.view', 'quizzes.create', 'quizzes.update', 'quizzes.delete',
            'fiches.view', 'fiches.create', 'fiches.update', 'fiches.delete',
            'glossaire.view', 'glossaire.create', 'glossaire.update', 'glossaire.delete',
            'media.manage', 'logs.view',
        ],
        self::ROLE_EDITEUR => [
            'courses.view', 'courses.create', 'courses.update',
            'exercises.view', 'exercises.create', 'exercises.update',
            'quizzes.view', 'quizzes.create', 'quizzes.update',
            'fiches.view', 'fiches.create', 'fiches.update',
            'glossaire.view', 'glossaire.create', 'glossaire.update',
            'media.manage',
        ],
        self::ROLE_UTILISATEUR => [
            'courses.view', 'exercises.view', 'quizzes.view', 'fiches.view', 'glossaire.view',
        ],
        self::ROLE_STUDENT => [
            'courses.view', 'exercises.view', 'quizzes.view', 'fiches.view', 'glossaire.view',
        ],
    ];

    /**
     * Champs assignables en masse (role, plan et premium_until volontairement exclus).
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'premium_until' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_user')
            ->withPivot(['assigned_by', 'created_at']);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class, 'actor_id');
    }

    public function hasRole(string $slug): bool
    {
        if ($this->role === $slug) {
            return true;
        }

        return $this->roles()->where('slug', $slug)->exists();
    }

    public function isAdmin(): bool
    {
        return $this->hasRole(self::ROLE_SUPER_ADMIN) || $this->hasRole(self::ROLE_ADMIN);
    }

    public function isTeacherOrAdmin(): bool
    {
        return $this->isAdmin()
            || $this->hasRole(self::ROLE_ADMIN_CONTENU)
            || $this->hasRole(self::ROLE_EDITEUR)
            || $this->hasRole(self::ROLE_TEACHER);
    }

    /**
     * Liste dédupliquée des rôles effectifs (colonne role + pivot role_user).
     *
     * @return list<string>
     */
    public function effectiveRoles(): array
    {
        $pivotRoles = $this->roles()->pluck('slug')->all();
        $all = array_filter(array_merge([$this->role ?: self::ROLE_STUDENT], $pivotRoles));

        return array_values(array_unique($all));
    }

    /**
     * Vérifie côté serveur si l'utilisateur dispose d'une permission précise.
     */
    public function hasPermission(string $permission): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        // 1. Permissions issues des tables roles -> permission_role -> permissions
        $fromDb = $this->roles()
            ->whereHas('permissions', static fn ($q) => $q->where('slug', $permission))
            ->exists();

        if ($fromDb) {
            return true;
        }

        // 2. Fallback cohérent sur la matrice par défaut pour les rôles assignés via users.role ou pivot sans seed
        foreach ($this->effectiveRoles() as $roleSlug) {
            $defaults = self::DEFAULT_ROLE_PERMISSIONS[$roleSlug] ?? [];
            if (in_array($permission, $defaults, true)) {
                // Si le rôle existe en base avec ses propres permissions définies, la BDD fait foi
                $dbRole = Role::where('slug', $roleSlug)->first();
                if ($dbRole && $dbRole->permissions()->exists()) {
                    if ($dbRole->permissions()->where('slug', $permission)->exists()) {
                        return true;
                    }
                    continue;
                }

                return true;
            }
        }

        return false;
    }

    /**
     * Liste triée et dédupliquée des permissions effectives de l'utilisateur.
     *
     * @return list<string>
     */
    public function effectivePermissions(): array
    {
        if ($this->isAdmin()) {
            $allDb = Permission::query()->orderBy('slug')->pluck('slug')->all();

            return $allDb !== [] ? $allDb : ['*'];
        }

        $perms = [];
        $roleSlugs = $this->effectiveRoles();
        $dbRoles = Role::with('permissions')->whereIn('slug', $roleSlugs)->get()->keyBy('slug');

        foreach ($roleSlugs as $slug) {
            $dbRole = $dbRoles->get($slug);
            if ($dbRole && $dbRole->permissions->isNotEmpty()) {
                foreach ($dbRole->permissions as $p) {
                    $perms[] = $p->slug;
                }
            } else {
                foreach (self::DEFAULT_ROLE_PERMISSIONS[$slug] ?? [] as $p) {
                    $perms[] = $p;
                }
            }
        }

        $unique = array_values(array_unique($perms));
        sort($unique);

        return $unique;
    }

    /**
     * Capacités Sanctum associées aux permissions de l'utilisateur.
     *
     * @return list<string>
     */
    public function abilitiesForRole(): array
    {
        if ($this->isAdmin()) {
            return ['*'];
        }

        return $this->effectivePermissions();
    }
}
