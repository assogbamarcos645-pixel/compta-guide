<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\HealthCheckService;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    public function __invoke(HealthCheckService $healthCheck): JsonResponse
    {
        $payload = $healthCheck->check();
        $httpStatus = $payload['status'] === 'ok' ? 200 : 503;

        return response()
            ->json(['data' => $payload], $httpStatus)
            ->header('X-API-Version', 'v1');
    }
}
