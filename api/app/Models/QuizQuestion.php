<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuizQuestion extends Model
{
    use HasUuids;

    protected $fillable = [
        'level_id',
        'chapter_slug',
        'question',
        'options',
        'answer_index',
        'explanation',
        'is_calc',
        'published',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'answer_index' => 'integer',
            'is_calc' => 'boolean',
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
