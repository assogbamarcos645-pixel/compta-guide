<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Throwable;

class HealthCheckService
{
    /**
     * Retourne l'état de santé de l'API et de la connexion base de données.
     *
     * @return array<string, mixed>
     */
    public function check(): array
    {
        $dbStatus = 'ok';
        $dbDriver = (string) config('database.default');

        try {
            DB::connection()->getPdo();
            DB::select('SELECT 1');
        } catch (Throwable) {
            $dbStatus = 'error';
        }

        $healthy = $dbStatus === 'ok';

        return [
            'status' => $healthy ? 'ok' : 'degraded',
            'service' => (string) config('app.name', 'Compta Guide API'),
            'api_version' => 'v1',
            'app_version' => (string) env('APP_VERSION', '2.0.0'),
            'environment' => (string) config('app.env'),
            'timestamp' => now()->toIso8601String(),
            'checks' => [
                'database' => [
                    'status' => $dbStatus,
                    'driver' => $dbDriver,
                ],
            ],
        ];
    }
}
