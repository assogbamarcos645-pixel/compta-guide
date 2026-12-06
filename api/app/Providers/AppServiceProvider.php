<?php

namespace App\Providers;

use App\Contracts\MediaStorageInterface;
use App\Models\User;
use App\Services\LaravelMediaStorage;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(MediaStorageInterface::class, LaravelMediaStorage::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::before(static function (User $user): ?bool {
            return $user->isAdmin() ? true : null;
        });

        foreach (array_keys(RolesAndPermissionsSeeder::PERMISSIONS) as $permission) {
            Gate::define($permission, static fn (User $user): bool => $user->hasPermission($permission));
        }
    }
}
