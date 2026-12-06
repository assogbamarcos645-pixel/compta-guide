<?php

namespace App\Http\Controllers\Api\V1;

use App\Contracts\MediaStorageInterface;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\AttachMediaRequest;
use App\Http\Requests\Api\V1\UploadMediaRequest;
use App\Http\Resources\Api\V1\MediaResource;
use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\Media;
use App\Services\ActivityLogger;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaController extends Controller
{
    private const RESOURCE_MAP = [
        'course' => Course::class,
        'chapter' => Chapter::class,
        'fiche' => Fiche::class,
        'exercise' => Exercise::class,
    ];

    public function __construct(
        private readonly MediaStorageInterface $storage,
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Media::query()->latest();

        if ($request->filled('visibility')) {
            $query->where('visibility', (string) $request->string('visibility'));
        }

        if ($request->filled('kind')) {
            $kind = (string) $request->string('kind');
            if ($kind === 'image') {
                $query->where('mime_type', 'like', 'image/%');
            } elseif ($kind === 'pdf') {
                $query->where('mime_type', 'application/pdf');
            }
        }

        if ($request->filled('resource_type') && isset(self::RESOURCE_MAP[(string) $request->string('resource_type')])) {
            $query->where('mediable_type', self::RESOURCE_MAP[(string) $request->string('resource_type')]);
        }

        if ($request->filled('resource_id')) {
            $query->where('mediable_id', (string) $request->string('resource_id'));
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where('original_name', 'like', $search);
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 30)));

        return MediaResource::collection($query->paginate($perPage));
    }

    public function show(Media $media): MediaResource
    {
        return new MediaResource($media);
    }

    public function download(Request $request, Media $media): StreamedResponse|JsonResponse
    {
        if ($media->visibility === 'private') {
            $user = $request->user('sanctum') ?? $request->user();
            $authorized = $request->hasValidSignature()
                || ($user && $user->hasPermission('media.manage'));

            if (! $authorized) {
                return response()->json([
                    'error' => [
                        'code' => 'PRIVATE_MEDIA',
                        'message' => 'Accès refusé : fichier privé ou lien expiré.',
                    ],
                ], 403);
            }
        }

        return $this->storage->download($media);
    }

    public function store(UploadMediaRequest $request): JsonResponse
    {
        $data = $request->validated();
        $target = null;

        if (! empty($data['resource_type']) && ! empty($data['resource_id'])) {
            $target = $this->resolveResource($data['resource_type'], $data['resource_id']);
            if (! $target) {
                return response()->json([
                    'error' => [
                        'code' => 'NOT_FOUND',
                        'message' => 'Ressource cible introuvable.',
                    ],
                ], 404);
            }
        }

        $visibility = $data['visibility'] ?? 'private';
        $dir = $target ? "{$data['resource_type']}s/{$target->getKey()}" : 'library';
        $meta = $this->storage->store($request->file('file'), $dir, $visibility);

        $media = Media::create([
            'disk' => $meta['disk'],
            'path' => $meta['path'],
            'original_name' => $meta['original_name'],
            'mime_type' => $meta['mime_type'],
            'size_bytes' => $meta['size_bytes'],
            'visibility' => $visibility,
            'mediable_type' => $target ? $target::class : null,
            'mediable_id' => $target ? (string) $target->getKey() : null,
            'uploaded_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log(
            $request->user(),
            'media.uploaded',
            $media,
            "Upload du média {$media->original_name}",
            ['mime' => $media->mime_type, 'size_bytes' => $media->size_bytes, 'visibility' => $visibility],
            $request,
        );

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function attach(AttachMediaRequest $request, Media $media): MediaResource|JsonResponse
    {
        $data = $request->validated();

        if (empty($data['resource_type']) || empty($data['resource_id'])) {
            $media->update(['mediable_type' => null, 'mediable_id' => null]);
            $this->activityLogger->log($request->user(), 'media.detached', $media, "Détachement du média {$media->original_name}", [], $request);

            return new MediaResource($media->refresh());
        }

        $target = $this->resolveResource($data['resource_type'], $data['resource_id']);
        if (! $target) {
            return response()->json([
                'error' => [
                    'code' => 'NOT_FOUND',
                    'message' => 'Ressource cible introuvable.',
                ],
            ], 404);
        }

        $media->update([
            'mediable_type' => $target::class,
            'mediable_id' => (string) $target->getKey(),
        ]);

        $this->activityLogger->log(
            $request->user(),
            'media.attached',
            $media,
            "Association du média {$media->original_name} à {$data['resource_type']}",
            ['resource_type' => $data['resource_type'], 'resource_id' => $data['resource_id']],
            $request,
        );

        return new MediaResource($media->refresh());
    }

    public function destroy(Request $request, Media $media): JsonResponse
    {
        $force = $request->boolean('force', false);

        if ($media->mediable_id !== null && ! $force) {
            return response()->json([
                'error' => [
                    'code' => 'MEDIA_IN_USE',
                    'message' => 'Ce média est associé à un contenu. Détachez-le ou confirmez avec force=1.',
                ],
            ], 409);
        }

        $this->storage->delete($media->disk, $media->path);
        $media->delete();

        $this->activityLogger->log(
            $request->user(),
            'media.deleted',
            $media,
            "Suppression du média {$media->original_name}",
            ['force' => $force],
            $request,
        );

        return response()->json(['data' => ['deleted' => true]]);
    }

    private function resolveResource(string $type, string $id): ?Model
    {
        $class = self::RESOURCE_MAP[$type] ?? null;

        return $class ? $class::find($id) : null;
    }
}
