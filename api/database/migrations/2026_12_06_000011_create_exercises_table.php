<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exercises', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('level_id', 10);
            $table->string('slug', 100);
            $table->unsignedInteger('position')->default(0);
            $table->string('title', 200);
            $table->string('type', 20)->default('journal');
            $table->string('chapter_slug', 100)->default('');
            $table->string('difficulty', 40)->default('Intermédiaire');
            $table->string('source', 160)->default('');
            $table->text('context')->default('');
            $table->json('payload')->nullable();
            $table->boolean('published')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['level_id', 'slug']);
            $table->index(['level_id', 'published', 'position']);
            $table->index(['level_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exercises');
    }
};
