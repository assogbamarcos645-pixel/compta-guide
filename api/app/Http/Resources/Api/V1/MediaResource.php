<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;

/**
 * @mixin \App\Models\Media
 */
class MediaResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $url = $this->visibility === 'public'
            ? route('api.v1.media.download', ['media' => $this->id])
            : URL::temporarySignedRoute('api.v1.media.download', now()->addMinutes(15), ['media' => $this->id]);

        return [
            'id' => $this->id,
            'disk' => $this->disk,
            'original_name' => $this->original_name,
            'mime_type' => $this->mime_type,
            'size_bytes' => $this->size_bytes,
            'visibility' => $this->visibility,
            'url' => $url,
            'resource_type' => $this->mapResourceType($this->mediable_type),
            'resource_id' => $this->mediable_id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    private function mapResourceType(?string $class): ?string
    {
        return match ($class) {
            Course::class => 'course',
            Chapter::class => 'chapter',
            Fiche::class => 'fiche',
            Exercise::class => 'exercise',
            default => null,
        };
    }
}
