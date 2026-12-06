<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\GlossaryTermRequest;
use App\Http\Resources\Api\V1\GlossaryTermResource;
use App\Models\GlossaryTerm;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class GlossaryTermController extends Controller
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $isAdmin = $request->is('api/v1/admin/*');

        $query = GlossaryTerm::query()->with(['category']);

        if (! $isAdmin || ! $request->boolean('include_drafts', true)) {
            $query->published();
        } elseif ($request->filled('status')) {
            $query->where('status', (string) $request->string('status'));
        }

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (string) $request->string('category_id'));
        }

        if ($request->filled('category')) {
            $catSlug = (string) $request->string('category');
            $query->whereHas('category', static fn ($q) => $q->where('slug', $catSlug));
        }

        if ($request->filled('letter')) {
            $letter = mb_substr(trim((string) $request->string('letter')), 0, 1);
            if ($letter !== '') {
                $query->where('term', 'like', $letter.'%');
            }
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('term', 'like', $search)
                    ->orWhere('definition', 'like', $search)
                    ->orWhere('example', 'like', $search)
                    ->orWhere('account_ref', 'like', $search);
            });
        }

        $dir = strtolower((string) $request->string('dir', 'asc')) === 'desc' ? 'desc' : 'asc';
        $query->orderBy('term', $dir);

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return GlossaryTermResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, GlossaryTerm $glossaryTerm): GlossaryTermResource
    {
        $user = $request->user('sanctum') ?? $request->user();
        if (! $glossaryTerm->published && ! $user?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new GlossaryTermResource($glossaryTerm->load(['category']));
    }

    public function store(GlossaryTermRequest $request): JsonResponse
    {
        $data = $request->validated();

        $published = array_key_exists('status', $data)
            ? $data['status'] === GlossaryTerm::STATUS_PUBLISHED
            : ($data['published'] ?? true);
        $status = $data['status'] ?? ($published ? GlossaryTerm::STATUS_PUBLISHED : GlossaryTerm::STATUS_DRAFT);

        $term = GlossaryTerm::create([
            'level_id' => $data['level_id'] ?? 'l1',
            'category_id' => $data['category_id'] ?? null,
            'term' => $data['term'],
            'slug' => $data['slug'] ?? Str::slug($data['term']),
            'account_ref' => $data['account_ref'] ?? '',
            'definition' => $data['definition'],
            'example' => $data['example'] ?? '',
            'published' => $published,
            'status' => $status,
            'created_by' => $request->user()?->id,
        ]);

        $this->activityLogger->log($request->user(), 'glossary.created', $term, "Création du terme {$term->term}", [], $request);

        return (new GlossaryTermResource($term->load(['category'])))
            ->response()
            ->setStatusCode(201);
    }

    public function update(GlossaryTermRequest $request, GlossaryTerm $glossaryTerm): GlossaryTermResource
    {
        $data = $request->validated();
        $patch = [];

        foreach (['level_id', 'category_id', 'term', 'slug', 'account_ref', 'definition', 'example'] as $field) {
            if (array_key_exists($field, $data)) {
                $patch[$field] = $data[$field];
            }
        }

        if (array_key_exists('status', $data)) {
            $patch['status'] = $data['status'];
            $patch['published'] = $data['status'] === GlossaryTerm::STATUS_PUBLISHED;
        } elseif (array_key_exists('published', $data)) {
            $patch['published'] = (bool) $data['published'];
            $patch['status'] = $patch['published'] ? GlossaryTerm::STATUS_PUBLISHED : GlossaryTerm::STATUS_DRAFT;
        }

        $glossaryTerm->update($patch);
        $this->activityLogger->log($request->user(), 'glossary.updated', $glossaryTerm, "Mise à jour du terme {$glossaryTerm->term}", ['fields' => array_keys($patch)], $request);

        return new GlossaryTermResource($glossaryTerm->refresh()->load(['category']));
    }

    public function togglePublish(Request $request, GlossaryTerm $glossaryTerm): GlossaryTermResource
    {
        $publish = $request->boolean('published', ! $glossaryTerm->published);

        $glossaryTerm->update([
            'published' => $publish,
            'status' => $publish ? GlossaryTerm::STATUS_PUBLISHED : GlossaryTerm::STATUS_DRAFT,
        ]);

        $this->activityLogger->log(
            $request->user(),
            $publish ? 'glossary.published' : 'glossary.unpublished',
            $glossaryTerm,
            ($publish ? 'Publication' : 'Dépublication')." du terme {$glossaryTerm->term}",
            [],
            $request,
        );

        return new GlossaryTermResource($glossaryTerm->refresh()->load(['category']));
    }

    public function destroy(Request $request, GlossaryTerm $glossaryTerm): JsonResponse
    {
        $glossaryTerm->update([
            'published' => false,
            'status' => GlossaryTerm::STATUS_ARCHIVED,
        ]);
        $glossaryTerm->delete();

        $this->activityLogger->log($request->user(), 'glossary.deleted', $glossaryTerm, "Archivage/suppression du terme {$glossaryTerm->term}", [], $request);

        return response()->json(['data' => ['deleted' => true, 'archived' => true]]);
    }
}
