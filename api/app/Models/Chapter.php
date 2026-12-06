<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Chapter extends Model
{
    use HasUuids, SoftDeletes;

    public const LEVELS = ['l1', 'l2', 'l3'];
    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_ARCHIVED = 'archived';

    protected $fillable = [
        'level_id',
        'course_id',
        'slug',
        'position',
        'title',
        'summary',
        'minutes',
        'is_key',
        'content_html',
        'recap',
        'published',
        'status',
        'published_at',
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
            'published_at' => 'datetime',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(Exercise::class)->orderBy('position');
    }

    public function quizzes(): HasMany
    {
        return $this->hasMany(Quiz::class);
    }

    public function fiches(): HasMany
    {
        return $this->hasMany(Fiche::class)->orderBy('position');
    }

    public function media(): MorphMany
    {
        return $this->morphMany(Media::class, 'mediable');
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
