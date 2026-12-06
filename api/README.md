# Compta Guide — Backend API (`/api/v1`)

Backend API REST Laravel pour **Compta Guide 2.0**, conçu pour servir le site public (`https://compta-guide.vercel.app`) et le dashboard d'administration mobile/PWA.

## Architecture du dossier `api/`

- `app/Models/` — Modèles Eloquent (`User` avec `HasApiTokens`, rôles `student` / `teacher` / `admin`, plans `free` / `premium`)
- `app/Http/Controllers/Api/V1/` — Contrôleurs versionnés (`HealthController`, `AuthController`)
- `app/Http/Requests/Api/V1/` — Validation dédiée (`RegisterRequest`, `LoginRequest`)
- `app/Http/Resources/Api/V1/` — Sérialisation JSON normalisée (`UserResource`)
- `app/Http/Middleware/` — Middleware métier (`EnsureUserHasRole`)
- `app/Policies/` — Autorisations fines (`UserPolicy`)
- `app/Services/` — Services applicatifs (`HealthCheckService`)
- `routes/api.php` — Routes préfixées `/api/v1`
- `tests/Feature/Api/V1/` — Tests automatisés (santé, authentification, rôles, erreurs JSON, CORS)

## Variables d'environnement (`.env`)

Copiez `.env.example` vers `.env` puis générez `APP_KEY` avec `php artisan key:generate`. Ne commitez jamais `.env`.

| Variable | Description | Exemple / Valeur par défaut |
| :--- | :--- | :--- |
| `APP_NAME` | Nom du service exposé sur `/api/v1/health` | `"Compta Guide API"` |
| `APP_ENV` | Environnement (`local`, `staging`, `production`) | `local` |
| `APP_KEY` | Clé de chiffrement Laravel (générée par Artisan) | *(générée localement)* |
| `APP_DEBUG` | Affichage des détails d'erreur (`false` en production) | `true` (local) / `false` (prod) |
| `APP_URL` | URL publique de l'API | `http://127.0.0.1:8000` |
| `APP_VERSION` | Version métier renvoyée par `/api/v1/health` | `2.0.0` |
| `DB_CONNECTION` | Pilote de base de données | `pgsql` |
| `DB_HOST` | Hôte PostgreSQL | `127.0.0.1` |
| `DB_PORT` | Port PostgreSQL | `5432` |
| `DB_DATABASE` | Nom de la base PostgreSQL | `compta_guide` |
| `DB_USERNAME` | Utilisateur PostgreSQL | `postgres` |
| `DB_PASSWORD` | Mot de passe PostgreSQL *(secret)* | *(vide dans `.env.example`)* |
| `CORS_ALLOWED_ORIGINS` | Origines autorisées séparées par des virgules | `https://compta-guide.vercel.app,...` |
| `CORS_SUPPORTS_CREDENTIALS` | Support des credentials CORS | `true` |
| `SANCTUM_STATEFUL_DOMAINS` | Domaines Sanctum autorisés | `compta-guide.vercel.app,localhost,127.0.0.1` |
| `SANCTUM_TOKEN_EXPIRATION_MINUTES` | Durée de validité des tokens Bearer (minutes) | `10080` (7 jours) |
| `FILESYSTEM_DISK` | Disque de stockage (`local` en dev, `s3` en prod) | `local` |
| `AWS_ACCESS_KEY_ID` | Clé d'accès S3 / Cloudflare R2 *(secret)* | *(vide)* |
| `AWS_SECRET_ACCESS_KEY` | Clé secrète S3 / Cloudflare R2 *(secret)* | *(vide)* |
| `AWS_DEFAULT_REGION` | Région S3 (`auto` pour Cloudflare R2) | `auto` |
| `AWS_BUCKET` | Nom du bucket objet | *(vide)* |
| `AWS_ENDPOINT` | Endpoint S3 personnalisé (Cloudflare R2 / MinIO) | *(vide)* |

## Commandes utiles

```bash
# Installer les dépendances
composer install

# Exécuter les migrations (PostgreSQL)
php artisan migrate

# Lancer la suite de tests
php artisan test

# Démarrer le serveur local
php artisan serve --host=127.0.0.1 --port=8000
```

## Endpoints `/api/v1` disponibles

- `GET /api/v1/health` — État de l'API et de la connexion base de données
- `POST /api/v1/auth/register` — Inscription étudiant + token Bearer Sanctum
- `POST /api/v1/auth/login` — Connexion + token Bearer Sanctum
- `GET /api/v1/auth/me` — Profil utilisateur authentifié
- `POST /api/v1/auth/logout` — Révocation du token courant
- `GET /api/v1/admin/status` — Vérification d'accès Admin/Enseignant (`auth:sanctum` + `role:admin,teacher`)
