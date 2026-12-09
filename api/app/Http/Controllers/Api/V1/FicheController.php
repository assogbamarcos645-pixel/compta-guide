<?php

namespace App\Http\Controllers\Api\V1;

use App\Contracts\MediaStorageInterface;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\FicheRequest;
use App\Http\Requests\Api\V1\UploadFicheMediaRequest;
use App\Http\Resources\Api\V1\FicheResource;
use App\Http\Resources\Api\V1\MediaResource;
use App\Models\Fiche;
use App\Models\Media;
use App\Services\ActivityLogger;
use App\Services\HtmlSanitizer;
use App\Support\ContentQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FicheController extends Controller
{
    private const ALLOWED_SORTS = ['position', 'title', 'published_at', 'created_at'];

    public function __construct(
        private readonly MediaStorageInterface $storage,
        private readonly HtmlSanitizer $sanitizer,
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $isAdmin = $request->is('api/v1/admin/*');

        $query = Fiche::query()->with(['level', 'category', 'media']);

        ContentQuery::applyVisibility($query, $request, $isAdmin);
        ContentQuery::applyLevelRelation($query, $request);
        ContentQuery::applyCategory($query, $request);

        if ($request->filled('course_id')) {
            $query->where('course_id', (string) $request->string('course_id'));
        }

        if ($request->filled('chapter_id')) {
            $query->where('chapter_id', (string) $request->string('chapter_id'));
        }

        if (($term = ContentQuery::searchTerm($request)) !== null) {
            $search = '%'.$term.'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('title', 'like', $search)
                    ->orWhere('summary', 'like', $search)
                    ->orWhere('description', 'like', $search);
            });
        }

        ContentQuery::applySort($query, $request, self::ALLOWED_SORTS, 'position', 'asc');
        $perPage = ContentQuery::perPage($request, 20);

        if (! $isAdmin && ! app()->environment('testing')) {
            $cacheKey = 'api.v1.fiches.'.md5($request->getQueryString() ?: 'default');
            $paginated = Cache::remember($cacheKey, 90, static fn () => $query->paginate($perPage)->withQueryString());

            return FicheResource::collection($paginated)
                ->additional(['meta_cache' => 'hit'])
                ->response()
                ->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
        }

        return FicheResource::collection($query->paginate($perPage)->withQueryString());
    }

    public function showBySlug(Request $request, string $slug): FicheResource
    {
        $user = $request->user('sanctum');
        $canViewDrafts = (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('fiches.view'));

        $fiche = Fiche::query()->where('slug', $slug)->with(['level', 'category', 'media'])->first();
        if (! $fiche || ($fiche->status !== Fiche::STATUS_PUBLISHED && ! $canViewDrafts)) {
            abort(404);
        }

        return new FicheResource($fiche);
    }

    public function downloadMedia(Request $request, string $slug, Media $media): StreamedResponse|JsonResponse
    {
        $user = $request->user('sanctum');
        $canViewDrafts = (bool) ($user && $user->isTeacherOrAdmin() && $user->hasPermission('fiches.view'));

        $fiche = Fiche::query()->where('slug', $slug)->first();
        if (! $fiche || ($fiche->status !== Fiche::STATUS_PUBLISHED && ! $canViewDrafts)) {
            abort(404);
        }

        if ($media->mediable_type !== Fiche::class || $media->mediable_id !== $fiche->id) {
            abort(404);
        }

        if ($media->visibility === 'private') {
            $isPremium = $user && $user->plan === 'premium' && $user->premium_until && $user->premium_until->isFuture();
            $authorized = $request->hasValidSignature()
                || ($user && $user->hasPermission('media.manage'))
                || $isPremium;
            if (! $authorized) {
                return response()->json([
                    'error' => [
                        'code' => 'PRIVATE_MEDIA',
                        'message' => 'Accès réservé aux abonnés Pass Examen ou administrateurs.',
                    ],
                ], 403);
            }
        }

        return $this->storage->download($media);
    }

    public function showAdmin(Fiche $fiche): FicheResource
    {
        $fiche->load(['level', 'category', 'media']);

        return new FicheResource($fiche);
    }

    public function store(FicheRequest $request): JsonResponse
    {
        $data = $request->validated();
        $status = $data['status'] ?? Fiche::STATUS_DRAFT;
        $publishedAt = $data['published_at'] ?? ($status === Fiche::STATUS_PUBLISHED ? now() : null);

        $fiche = Fiche::create([
            'level_id' => $data['level_id'] ?? null,
            'course_id' => $data['course_id'] ?? null,
            'chapter_id' => $data['chapter_id'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'slug' => $data['slug'] ?? Str::slug($data['title']),
            'title' => $data['title'],
            'summary' => $data['summary'] ?? '',
            'description' => $data['description'] ?? '',
            'content_html' => $this->sanitizer->clean($data['content_html'] ?? ''),
            'key_points' => $data['key_points'] ?? [],
            'position' => $data['position'] ?? 0,
            'status' => $status,
            'published_at' => $publishedAt,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log($request->user(), 'fiches.created', $fiche, "Création de la fiche {$fiche->title}", [], $request);

        return (new FicheResource($fiche->load(['level', 'category', 'media'])))
            ->response()
            ->setStatusCode(201);
    }

    public function update(FicheRequest $request, Fiche $fiche): FicheResource
    {
        $data = $request->validated();
        $patch = [];

        foreach (['level_id', 'course_id', 'chapter_id', 'category_id', 'slug', 'title', 'summary', 'description', 'key_points', 'position', 'status', 'published_at'] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (array_key_exists('content_html', $data)) {
            $patch['content_html'] = $this->sanitizer->clean((string) ($data['content_html'] ?? ''));
        }

        if (($patch['status'] ?? null) === Fiche::STATUS_PUBLISHED && ! $fiche->published_at && ! array_key_exists('published_at', $patch)) {
            $patch['published_at'] = now();
        }

        $fiche->update($patch);
        $this->activityLogger->log($request->user(), 'fiches.updated', $fiche, "Mise à jour de la fiche {$fiche->title}", ['fields' => array_keys($patch)], $request);

        return new FicheResource($fiche->refresh()->load(['level', 'category', 'media']));
    }

    public function togglePublish(Request $request, Fiche $fiche): FicheResource
    {
        $publish = $request->boolean('published', $fiche->status !== Fiche::STATUS_PUBLISHED);

        $fiche->update([
            'status' => $publish ? Fiche::STATUS_PUBLISHED : Fiche::STATUS_DRAFT,
            'published_at' => $publish ? ($fiche->published_at ?? now()) : null,
        ]);

        $this->activityLogger->log(
            $request->user(),
            $publish ? 'fiches.published' : 'fiches.unpublished',
            $fiche,
            ($publish ? 'Publication' : 'Dépublication')." de la fiche {$fiche->title}",
            [],
            $request,
        );

        return new FicheResource($fiche->refresh()->load(['level', 'category', 'media']));
    }

    public function destroy(Request $request, Fiche $fiche): JsonResponse
    {
        $fiche->update(['status' => Fiche::STATUS_ARCHIVED]);
        $fiche->delete();

        $this->activityLogger->log($request->user(), 'fiches.deleted', $fiche, "Archivage/suppression de la fiche {$fiche->title}", [], $request);

        return response()->json(['data' => ['deleted' => true, 'archived' => true]]);
    }

    public function uploadMedia(UploadFicheMediaRequest $request, Fiche $fiche): JsonResponse
    {
        $file = $request->file('file');
        $visibility = (string) $request->input('visibility', 'private');

        $meta = $this->storage->store($file, "fiches/{$fiche->id}", $visibility);

        $media = $fiche->media()->create([
            'disk' => $meta['disk'],
            'path' => $meta['path'],
            'original_name' => $meta['original_name'],
            'mime_type' => $meta['mime_type'],
            'size_bytes' => $meta['size_bytes'],
            'visibility' => $visibility,
            'uploaded_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log(
            $request->user(),
            'fiches.media_uploaded',
            $fiche,
            "Upload du fichier {$media->original_name}",
            ['media_id' => $media->id, 'size_bytes' => $media->size_bytes],
            $request,
        );

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function deleteMedia(Request $request, Fiche $fiche, Media $media): JsonResponse
    {
        if ($media->mediable_type !== Fiche::class || $media->mediable_id !== $fiche->id) {
            abort(404);
        }

        $this->storage->delete($media->disk, $media->path);
        $media->delete();

        $this->activityLogger->log(
            $request->user(),
            'fiches.media_deleted',
            $fiche,
            "Suppression du fichier {$media->original_name}",
            ['media_id' => $media->id],
            $request,
        );

        return response()->json(['data' => ['deleted' => true]]);
    }
}
