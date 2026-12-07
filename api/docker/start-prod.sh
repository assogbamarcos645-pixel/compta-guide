#!/bin/sh
set -e

php artisan config:cache
php artisan route:cache
php artisan view:cache

if [ "${RUN_MIGRATIONS_ON_BOOT:-false}" = "true" ]; then
  php artisan migrate --force || echo "[WARN] php artisan migrate failed on boot — check Deploy Logs" >&2
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8080}"
