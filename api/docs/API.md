# Documentation API — Compta Guide (`/api/v1`)

La spécification complète **OpenAPI 3.1.0** est maintenue dans [`api/docs/openapi.yaml`](openapi.yaml) et consultable de manière interactive dans Swagger UI à l'adresse `/docs/` (alimentée par `GET /api/v1/openapi.yaml`).

> **Sécurité :** ne jamais stocker ni copier de vrais tokens ou secrets dans cette documentation. Utilisez uniquement des marqueurs comme `<VOTRE_TOKEN_BEARER>`.

---

## 1. Conventions générales

- **Préfixe versionné** : `/api/v1`
- **Format** : JSON (`Accept: application/json`, `Content-Type: application/json` ou `multipart/form-data` pour l'upload de médias)
- **Pagination uniforme** : `?page=1&per_page=15` (`per_page` borné de `1` à `100`, liens `links.next` / `links.prev` préservant les paramètres actifs)
- **Filtres et tri communs** :
  - `q` : recherche plein texte (max 120 car.)
  - `level` (`l1`, `l2`, `l3`) ou `level_id`
  - `category` (slug) ou `category_id`
  - `status` (`draft`, `published`, `archived` — réservé aux routes `/admin/*`)
  - `sort` + `dir` (`asc` / `desc`)

---

## 2. Authentification & RBAC

- **Mode** : Laravel Sanctum Bearer Token stateless (`Authorization: Bearer <VOTRE_TOKEN_BEARER>`).
- **Expiration** : 24 h pour les sessions admin (`/auth/admin/login`), 7 jours pour les sessions standard (`/auth/login`).
- **Rôles & permissions** :
  - `super_admin` : toutes les permissions (24/24) dont `users.manage`, `settings.manage`, `logs.view` et toutes les suppressions.
  - `admin_contenu` : CRUD complet et publication/suppression sur tous les contenus + `media.manage` + `logs.view` (sans `users.manage` ni `settings.manage`).
  - `editeur` : consultation, création et mise à jour des contenus (sans suppression, sans `logs.view`, sans `users.manage`).
  - `utilisateur` : accès public uniquement (`403` sur `/api/v1/admin/*`).

---

## 3. Exemples rapides (cURL)

### Connexion administrateur
```bash
curl -X POST http://127.0.0.1:8000/api/v1/auth/admin/login \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"<VOTRE_MOT_DE_PASSE>"}'
```

### Lister les cours publiés (public, filtré et trié)
```bash
curl "http://127.0.0.1:8000/api/v1/courses?level=l1&q=bilan&sort=title&dir=asc&per_page=10" \
  -H "Accept: application/json"
```

### Créer un cours (admin, permission `courses.create`)
```bash
curl -X POST http://127.0.0.1:8000/api/v1/admin/courses \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <VOTRE_TOKEN_BEARER>" \
  -d '{"level_id":"<UUID_NIVEAU>","title":"Le Bilan SYSCOHADA","status":"draft"}'
```

### Uploader un PDF dans la médiathèque (`media.manage`)
```bash
curl -X POST http://127.0.0.1:8000/api/v1/admin/media \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <VOTRE_TOKEN_BEARER>" \
  -F "file=@./antiseche.pdf" \
  -F "visibility=private"
```

---

## 4. Format des erreurs et codes HTTP

| Code HTTP | Code métier (`error.code`) | Signification |
| :---: | :--- | :--- |
| `200` / `201` | — | Succès / Ressource créée |
| `401` | `UNAUTHENTICATED` | Token absent, invalide ou expiré |
| `403` | `FORBIDDEN` / `PRIVATE_MEDIA` | Rôle ou permission insuffisant, ou lien signé expiré |
| `404` | `NOT_FOUND` | Ressource introuvable ou brouillon masqué en public |
| `405` | `METHOD_NOT_ALLOWED` | Méthode HTTP non autorisée |
| `409` | `CONFLICT` | Suppression protégée (chapitres ou média rattachés — utiliser `?force=1`) |
| `422` | `VALIDATION_ERROR` | Données invalides (`error.details` liste les champs en erreur) |
| `429` | `TOO_MANY_REQUESTS` | Limite de débit (rate limit) dépassée |
| `500` | `INTERNAL_ERROR` | Erreur serveur (détails masqués si `APP_DEBUG=false`) |
