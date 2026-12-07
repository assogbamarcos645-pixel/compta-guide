<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Chapter;
use App\Models\Course;
use App\Models\Exercise;
use App\Models\Fiche;
use App\Models\GlossaryTerm;
use App\Models\Media;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\ActivityLog
 */
class ActivityLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $props = is_array($this->properties) ? $this->properties : [];

        return [
            'id' => $this->id,
            'actor' => $this->actor ? [
                'id' => $this->actor->id,
                'name' => $this->actor->name,
                'email' => $this->actor->email,
                'role' => $this->actor->role,
            ] : null,
            'action' => $this->action,
            'resource_type' => self::mapResourceType($this->subject_type),
            'resource_id' => $this->subject_id,
            'result' => (string) ($props['result'] ?? 'success'),
            'description' => $this->description,
            'technical' => [
                'ip_address' => $this->ip_address,
                'user_agent' => $this->user_agent,
                'method' => $props['http_method'] ?? null,
                'path' => $props['http_path'] ?? null,
            ],
            'properties' => collect($props)->except(['result', 'http_method', 'http_path'])->all(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    public static function mapResourceType(?string $class): ?string
    {
        return match ($class) {
            Course::class => 'course',
            Chapter::class => 'chapter',
            Exercise::class => 'exercise',
            Quiz::class => 'quiz',
            Question::class => 'question',
            Fiche::class => 'fiche',
            GlossaryTerm::class => 'glossary',
            Media::class => 'media',
            User::class => 'user',
            default => $class ? strtolower(class_basename($class)) : null,
        };
    }

    public static function resolveSubjectClass(string $type): ?string
    {
        return match (strtolower(trim($type))) {
            'course', 'courses' => Course::class,
            'chapter', 'chapters' => Chapter::class,
            'exercise', 'exercises' => Exercise::class,
            'quiz', 'quizzes' => Quiz::class,
            'question', 'questions' => Question::class,
            'fiche', 'fiches' => Fiche::class,
            'glossary', 'glossary_term', 'glossary_terms' => GlossaryTerm::class,
            'media' => Media::class,
            'user', 'users' => User::class,
            default => null,
        };
    }
}
