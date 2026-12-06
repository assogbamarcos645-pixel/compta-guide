<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quiz_questions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('level_id', 10);
            $table->string('chapter_slug', 100)->default('');
            $table->text('question');
            $table->json('options');
            $table->unsignedTinyInteger('answer_index')->default(0);
            $table->text('explanation')->default('');
            $table->boolean('is_calc')->default(false);
            $table->boolean('published')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['level_id', 'published']);
            $table->index(['level_id', 'chapter_slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quiz_questions');
    }
};
