<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Exercise extends Model
{
    use HasUuids, SoftDeletes;

    public const TYPES = ['journal', 'bilan', 'compte', 'facture'];
    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_ARCHIVED = 'archived';

    protected $fillable = [
        'level_id',
        'course_id',
        'chapter_id',
        'category_id',
        'slug',
        'position',
        'title',
        'type',
        'chapter_slug',
        'difficulty',
        'source',
        'context',
        'statement_html',
        'correction_html',
        'correction_public',
        'payload',
        'published',
        'status',
        'published_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'correction_public' => 'boolean',
            'payload' => 'array',
            'published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function chapter(): BelongsTo
    {
        return $this->belongsTo(Chapter::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function canViewCorrection(?User $user): bool
    {
        if ($user && $user->isTeacherOrAdmin() && $user->hasPermission('exercises.view')) {
            return true;
        }

        return (bool) $this->correction_public;
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('published', true);
    }

    public function scopeForLevel(Builder $query, string $levelId): Builder
    {
        return $query->where('level_id', $levelId);
    }
}
