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

    protected $fillable = [
        'level_id',
        'course_id',
        'chapter_id',
        'slug',
        'position',
        'title',
        'type',
        'chapter_slug',
        'difficulty',
        'source',
        'context',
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

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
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
