<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Helper centralisé pour harmoniser pagination, recherche, filtres et tri
 * sur tous les endpoints de contenus de l'API v1.
 */
final class ContentQuery
{
    public const VALID_STATUSES = ['draft', 'published', 'archived'];

    public static function searchTerm(Request $request): ?string
    {
        if (! $request->filled('q')) {
            return null;
        }

        $clean = mb_substr(trim((string) $request->string('q')), 0, 120);

        return $clean !== '' ? $clean : null;
    }

    public static function perPage(Request $request, int $default = 15, int $max = 100): int
    {
        return min($max, max(1, (int) $request->integer('per_page', $default)));
    }

    /**
     * Filtre de statut : public = publiés uniquement ; admin = filtrable par statut valide.
     */
    public static function applyVisibility(Builder $query, Request $request, bool $isAdmin, bool $allowDraftToggle = false): void
    {
        if (! $isAdmin || ($allowDraftToggle && ! $request->boolean('include_drafts', true))) {
            $query->published();

            return;
        }

        if ($request->filled('status')) {
            $status = strtolower(trim((string) $request->string('status')));
            if (in_array($status, self::VALID_STATUSES, true)) {
                $query->where('status', $status);
            }
        }
    }

    /**
     * Filtre de niveau pour les tables liées à `levels.id` (Course, Fiche, Quiz).
     * Accepte `level` (code l1/l2/l3) et `level_id` (UUID ou code).
     */
    public static function applyLevelRelation(Builder $query, Request $request): void
    {
        if ($request->filled('level_id')) {
            $val = trim((string) $request->string('level_id'));
            if (in_array($val, ['l1', 'l2', 'l3'], true)) {
                $query->whereHas('level', static fn (Builder $q) => $q->where('code', $val));
            } else {
                $query->where('level_id', $val);
            }
        }

        if ($request->filled('level')) {
            $code = strtolower(trim((string) $request->string('level')));
            $query->whereHas('level', static fn (Builder $q) => $q->where('code', $code));
        }
    }

    /**
     * Filtre de niveau pour les tables stockant le code niveau dans `level_id` (Chapter, Exercise, GlossaryTerm).
     * Accepte `level` et `level_id`.
     */
    public static function applyLevelCode(Builder $query, Request $request): void
    {
        $code = null;
        if ($request->filled('level')) {
            $code = strtolower(trim((string) $request->string('level')));
        } elseif ($request->filled('level_id')) {
            $code = strtolower(trim((string) $request->string('level_id')));
        }

        if ($code !== null && $code !== '') {
            $query->where('level_id', $code);
        }
    }

    /**
     * Filtre de catégorie acceptant `category` (slug) et `category_id` (UUID).
     */
    public static function applyCategory(Builder $query, Request $request): void
    {
        if ($request->filled('category_id')) {
            $query->where('category_id', trim((string) $request->string('category_id')));
        }

        if ($request->filled('category')) {
            $slug = trim((string) $request->string('category'));
            $query->whereHas('category', static fn (Builder $q) => $q->where('slug', $slug));
        }
    }

    /**
     * Tri sécurisé par liste blanche avec ordre secondaire déterministe.
     *
     * @param  array<int, string>  $allowedSorts
     */
    public static function applySort(
        Builder $query,
        Request $request,
        array $allowedSorts,
        string $defaultSort,
        string $defaultDir = 'asc',
        string $secondarySort = 'created_at',
        string $secondaryDir = 'desc',
    ): void {
        $requestedSort = trim((string) $request->string('sort'));
        $sort = in_array($requestedSort, $allowedSorts, true) ? $requestedSort : $defaultSort;

        $requestedDir = strtolower(trim((string) $request->string('dir', $defaultDir)));
        $dir = in_array($requestedDir, ['asc', 'desc'], true) ? $requestedDir : $defaultDir;

        $query->orderBy($sort, $dir);

        if ($secondarySort !== '' && $secondarySort !== $sort) {
            $query->orderBy($secondarySort, $secondaryDir);
        }
    }
}
