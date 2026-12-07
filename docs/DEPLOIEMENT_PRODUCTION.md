# Déploiement Production & Procédure de Rollback — Compta Guide 2.0

Ce guide couvre la mise en production sécurisée du **frontend public**, du **dashboard admin PWA** et de **l'API Laravel (`/api/v1`)** avec **PostgreSQL** et **stockage objet S3 / Cloudflare R2**.

> **Règle impérative :** aucun secret (`APP_KEY`, mot de passe PostgreSQL, clé S3/R2, token Bearer) ne doit jamais être écrit dans le code source ou dans Git. Toutes les valeurs sensibles sont injectées via les variables d'environnement de la plateforme d'hébergement.

---

## 1. Architecture cible recommandée

- **Frontend public + Dashboard Admin PWA** : hébergement statique HTTPS (ex. **Vercel** via `vercel.json`) sur `https://compta-guide.votre-domaine.com` et `https://compta-guide.votre-domaine.com/admin/`.
- **API Backend (`/api/v1`)** : conteneur Docker (`api/Dockerfile`) sur **Render / Railway / Fly.io / VPS** sur `https://api.votre-domaine.com`.
- **Base de données** : **PostgreSQL 15/16 managé** avec sauvegardes automatiques quotidiennes (PITR recommandé).
- **Stockage médias (PDF/images)** : bucket **Cloudflare R2** ou **AWS S3** (accès privé par défaut, URLs signées temporaires 15 min).

---

## 2. Variables d'environnement de production (API)

Configurer dans le panneau secrets de l'hébergeur (jamais dans Git) :

| Variable | Valeur recommandée en production |
| :--- | :--- |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | Générée via `php artisan key:generate --show` |
| `APP_URL` | `https://api.votre-domaine.com` |
| `LOG_CHANNEL` | `stderr` (ou `daily` sur VPS) |
| `LOG_LEVEL` | `warning` |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Identifiants PostgreSQL managé (SSL activé) |
| `CORS_ALLOWED_ORIGINS` | `https://compta-guide.votre-domaine.com` (sans wildcard `*`) |
| `CORS_SUPPORTS_CREDENTIALS` | `false` (mode Bearer stateless) |
| `SANCTUM_ADMIN_TOKEN_EXPIRATION_MINUTES` | `1440` (24 h) |
| `SANCTUM_TOKEN_EXPIRATION_MINUTES` | `10080` (7 jours) |
| `FILESYSTEM_DISK` | `s3` (ou `local` avec volume persistant) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET`, `AWS_ENDPOINT` | Identifiants bucket R2/S3 |

---

## 3. Checklist de déploiement (dans l'ordre)

### A. Pré-vol local (avant tout déploiement)
- [ ] Exécuter `node scripts/preflight-prod.mjs` → **100 % OK** (0 secret, syntaxe JS, manifests & icônes PWA).
- [ ] Exécuter `Set-Location api; php artisan test` → **59/59 tests réussis** (base isolée).
- [ ] Exécuter `node --test tests/frontend/public-api.unit.test.mjs` → **3/3 passés**.
- [ ] Exécuter `composer audit` dans `api/` → **0 vulnérabilité**.
- [ ] Mettre à jour `window.PUBLIC_API_CONFIG.baseUrl` dans `js/api-config.js` avec `https://api.votre-domaine.com/api/v1` (sans secret).
- [ ] Vérifier que `admin/index.html` et `index.html` autorisent le domaine API HTTPS dans la CSP `connect-src`.

### B. Base de données PostgreSQL & Sauvegarde préalable
- [ ] Créer un snapshot manuel PostgreSQL (`pg_dump -Fc "$DATABASE_URL" -f backup-avant-deploiement.dump`) avant toute migration.
- [ ] Vérifier la connectivité PostgreSQL TLS depuis le conteneur API.

### C. Déploiement Backend (`/api/v1`)
- [ ] Construire et déployer l'image Docker `api/Dockerfile` avec toutes les variables d'environnement de production.
- [ ] Exécuter les migrations : `php artisan migrate --force`.
- [ ] Initialiser les référentiels (idempotents) :
  - `php artisan db:seed --class=RolesAndPermissionsSeeder --force`
  - `php artisan db:seed --class=TaxonomySeeder --force`
- [ ] Créer le compte `super_admin` initial (hors Git, mot de passe fort unique).
- [ ] Si migration des données historiques requise :
  - `php artisan compta:import-legacy --dry-run` puis `php artisan compta:import-legacy`.
- [ ] Vérifier les caches Laravel : `php artisan config:cache && php artisan route:cache && php artisan view:cache`.

### D. Déploiement Frontend Public & Admin PWA
- [ ] Déployer la racine sur Vercel (`vercel.json` applique HSTS, `nosniff`, `X-Frame-Options: DENY` et `no-store` sur `sw.js` et `admin/sw.js`).
- [ ] Configurer les DNS + certificat **HTTPS** automatique sur le domaine principal et le sous-domaine API.

### E. Vérifications post-déploiement (Smoke Tests)
- [ ] **Health check** : `GET https://api.votre-domaine.com/api/v1/health` → `200 {"data":{"status":"ok","database":"connected"}}`.
- [ ] **CORS** : requête `OPTIONS` depuis `https://compta-guide.votre-domaine.com` → `Access-Control-Allow-Origin` exact, pas de `*`.
- [ ] **PWA Android** : vérifier l'installabilité de `/` et `/admin/` (Chrome DevTools → Application → Manifest & Service Workers actifs).
- [ ] **Auth & RBAC** : connexion admin réussie sur `/admin/`, refus `403` confirmé pour un compte étudiant.
- [ ] **Upload média** : upload d'un PDF privé → lien signé temporaire OK, accès sans signature → `403`.
- [ ] **Logs** : vérifier l'absence d'erreurs `500` dans les logs serveur et la trace dans `GET /api/v1/admin/activity-logs`.

---

## 4. Procédure de Rollback (Retour arrière)

En cas d'incident critique après déploiement (erreurs `500`, régression bloquante, échec migration) :

### Étape 1 — Rollback immédiat du frontend (30 s)
- Dans Vercel → **Deployments** → sélectionner le dernier déploiement stable précédent → **Instant Rollback**.
- Si un Service Worker défectueux était en cause, incrémenter `CACHE_NAME` dans `sw.js` / `admin/sw.js` pour forcer l'invalidation client.

### Étape 2 — Rollback du conteneur API (1–2 min)
- Redéployer le tag d'image Docker précédent (version N-1) depuis le panneau de l'hébergeur.
- Vider les caches : `php artisan optimize:clear`.

### Étape 3 — Rollback des migrations ou des données (uniquement si le schéma/données ont changé)
- **Migrations schéma** : `php artisan migrate:rollback --step=1 --force` (vérifier d'abord que la perte de colonne/table est acceptable).
- **Données legacy importées** : utiliser la sauvegarde générée automatiquement avant l'import :
  ```bash
  php artisan compta:rollback-legacy storage/app/migration/backups/backup-YYYYMMDD-HHMMSS-xxxx.json --force
  ```
- **Restauration complète PostgreSQL** (dernier recours) :
  ```bash
  pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" backup-avant-deploiement.dump
  ```

### Étape 4 — Validation post-rollback
- [ ] Vérifier `GET /api/v1/health` → `200 OK`.
- [ ] Vérifier le chargement du site public (`/`) et la connexion admin (`/admin/`).
- [ ] Consigner l'incident et ajouter un test de non-régression avant toute nouvelle tentative de déploiement.

---

## 5. CI/CD GitHub Actions (`.github/workflows/`)

- **Pull Request & push (`ci.yml`)** : installe les dépendances Composer (avec cache), vérifie la syntaxe PHP, exécute `composer audit`, lance les 59 tests PHPUnit en base isolée, valide le build `api/Dockerfile`, exécute `node scripts/preflight-prod.mjs` et les tests unitaires frontend.
- **Production (`deploy-production.yml`)** : exige le succès complet de `ci.yml`, utilise l'environnement protégé GitHub `production` (approbation manuelle activable dans GitHub), **n'exécute aucune migration destructive** et lit tous les secrets exclusivement depuis **GitHub → Settings → Secrets and variables → Actions** :
  - Secrets : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `API_DEPLOY_HOOK_URL`.
  - Variable (non secrète) : `API_PRODUCTION_URL` (ex. `https://api.votre-domaine.com`) pour le health check automatique post-déploiement.
