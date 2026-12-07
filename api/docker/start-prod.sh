#!/bin/sh
set -e

export CACHE_STORE="${CACHE_STORE:-file}"
export SESSION_DRIVER="${SESSION_DRIVER:-file}"

php artisan config:cache
php artisan route:cache
php artisan view:cache

if [ "${RUN_MIGRATIONS_ON_BOOT:-false}" = "true" ]; then
  if [ "${DB_CONNECTION:-}" = "pgsql" ] && [ -n "${DB_SCHEMA:-}" ] && [ "${DB_SCHEMA}" != "public" ]; then
    php -r '
      $schema = preg_replace("/[^a-zA-Z0-9_]/", "", getenv("DB_SCHEMA"));
      $dsn = sprintf("pgsql:host=%s;port=%s;dbname=%s;sslmode=%s", getenv("DB_HOST"), getenv("DB_PORT") ?: "5432", getenv("DB_DATABASE"), getenv("DB_SSLMODE") ?: "require");
      $pdo = new PDO($dsn, getenv("DB_USERNAME"), getenv("DB_PASSWORD"), [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
      $pdo->exec("CREATE SCHEMA IF NOT EXISTS \"{$schema}\"");
      echo "[INFO] PostgreSQL schema ready: {$schema}\n";
    ' || echo "[WARN] Could not ensure schema" >&2
  fi

  php artisan migrate --force || echo "[WARN] php artisan migrate failed on boot — check Deploy Logs" >&2
  php artisan db:seed --class=RolesAndPermissionsSeeder --force || true
  php artisan db:seed --class=TaxonomySeeder --force || true
fi

export PHP_CLI_SERVER_WORKERS="${PHP_CLI_SERVER_WORKERS:-4}"
exec php artisan serve --host=0.0.0.0 --port="${PORT:-8080}"
