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
    use HasApiTokens, HasFactory, Notifiable;

    public const ROLE_STUDENT = 'student';
    public const ROLE_TEACHER = 'teacher';
    public const ROLE_ADMIN = 'admin';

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
        return $this->hasRole(self::ROLE_ADMIN);
    }

    public function isTeacherOrAdmin(): bool
    {
        return $this->hasRole(self::ROLE_ADMIN) || $this->hasRole(self::ROLE_TEACHER);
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
     * Capacités Sanctum associées au rôle de l'utilisateur.
     *
     * @return list<string>
     */
    public function abilitiesForRole(): array
    {
        if ($this->isAdmin()) {
            return ['*'];
        }

        if ($this->hasRole(self::ROLE_TEACHER)) {
            return ['content:read', 'content:write', 'progress:own'];
        }

        return ['content:read', 'progress:own'];
    }
}
