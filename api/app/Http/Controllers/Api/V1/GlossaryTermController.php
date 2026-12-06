<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\GlossaryTermRequest;
use App\Http\Resources\Api\V1\GlossaryTermResource;
use App\Models\GlossaryTerm;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class GlossaryTermController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = GlossaryTerm::query()->orderBy('term');

        if ($request->filled('level_id')) {
            $query->forLevel((string) $request->string('level_id'));
        }

        if (! $request->is('api/v1/admin/*') || ! $request->boolean('include_drafts', true)) {
            $query->published();
        }

        if ($request->filled('q')) {
            $search = '%'.trim((string) $request->string('q')).'%';
            $query->where(static function ($q) use ($search): void {
                $q->where('term', 'like', $search)->orWhere('definition', 'like', $search);
            });
        }

        $perPage = min(100, max(1, (int) $request->integer('per_page', 50)));

        return GlossaryTermResource::collection($query->paginate($perPage));
    }

    public function show(Request $request, GlossaryTerm $glossaryTerm): GlossaryTermResource
    {
        if (! $glossaryTerm->published && ! $request->user()?->isTeacherOrAdmin()) {
            abort(404);
        }

        return new GlossaryTermResource($glossaryTerm);
    }

    public function store(GlossaryTermRequest $request): JsonResponse
    {
        $data = $request->validated();

        $term = GlossaryTerm::create([
            'level_id' => $data['level_id'],
            'term' => $data['term'],
            'account_ref' => $data['account_ref'] ?? '',
            'definition' => $data['definition'],
            'published' => $data['published'] ?? true,
            'created_by' => $request->user()?->id,
        ]);

        return (new GlossaryTermResource($term))
            ->response()
            ->setStatusCode(201);
    }

    public function update(GlossaryTermRequest $request, GlossaryTerm $glossaryTerm): GlossaryTermResource
    {
        $data = $request->validated();

        $glossaryTerm->update([
            'level_id' => $data['level_id'],
            'term' => $data['term'],
            'account_ref' => $data['account_ref'] ?? '',
            'definition' => $data['definition'],
            'published' => $data['published'] ?? $glossaryTerm->published,
        ]);

        return new GlossaryTermResource($glossaryTerm->refresh());
    }

    public function destroy(GlossaryTerm $glossaryTerm): JsonResponse
    {
        $glossaryTerm->delete();

        return response()->json(['data' => ['deleted' => true]]);
    }
}
