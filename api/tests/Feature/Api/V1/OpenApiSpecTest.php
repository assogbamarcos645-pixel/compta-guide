<?php

namespace Tests\Feature\Api\V1;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;
use Symfony\Component\Yaml\Yaml;
use Tests\TestCase;

class OpenApiSpecTest extends TestCase
{
    public function test_openapi_yaml_is_served_valid_covers_all_v1_routes_and_contains_no_real_secrets(): void
    {
        $res = $this->get('/api/v1/openapi.yaml');
        $res->assertOk();

        $raw = (string) File::get(base_path('docs/openapi.yaml'));
        $md = (string) File::get(base_path('docs/API.md'));

        // Zéro secret ou vrai token dans la documentation
        foreach ([$raw, $md] as $doc) {
            $this->assertDoesNotMatchRegularExpression('/\bcg_[A-Za-z0-9]{12,}/', $doc);
            $this->assertDoesNotMatchRegularExpression('/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/', $doc);
        }

        $spec = Yaml::parse($raw);
        $this->assertIsArray($spec);
        $this->assertSame('3.1.0', $spec['openapi'] ?? null);
        $this->assertArrayHasKey('paths', $spec);

        $documentedPaths = array_keys($spec['paths']);

        // Vérifie que chaque route /api/v1/* enregistrée dans Laravel est documentée dans openapi.yaml
        $missing = [];
        foreach (Route::getRoutes() as $route) {
            $uri = $route->uri();
            if (! str_starts_with($uri, 'api/v1/')) {
                continue;
            }
            $relPath = '/'.substr($uri, strlen('api/v1/'));
            if (! in_array($relPath, $documentedPaths, true)) {
                $missing[] = $relPath;
            }
        }

        $this->assertSame([], array_values(array_unique($missing)), 'Routes /api/v1 non documentées dans openapi.yaml');
    }
}
