<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Chapter extends Model
{
    use HasUuids;

    public const LEVELS = ['l1', 'l2', 'l3'];

    protected $fillable = [
        'level_id',
        'slug',
        'position',
        'title',
        'summary',
        'minutes',
        'is_key',
        'content_html',
        'recap',
        'published',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'minutes' => 'integer',
            'is_key' => 'boolean',
            'recap' => 'array',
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
