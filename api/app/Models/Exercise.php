<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Exercise extends Model
{
    use HasUuids;

    public const TYPES = ['journal', 'bilan', 'compte', 'facture'];

    protected $fillable = [
        'level_id',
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
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'payload' => 'array',
            'published' => 'boolean',
        ];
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
