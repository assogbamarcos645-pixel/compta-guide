<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quizzes', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('level_id')->nullable()->constrained('levels')->nullOnDelete();
            $table->foreignUuid('course_id')->nullable()->constrained('courses')->nullOnDelete();
            $table->foreignUuid('chapter_id')->nullable()->constrained('chapters')->nullOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('title', 200);
            $table->text('description')->default('');
            $table->unsignedSmallInteger('duration_minutes')->default(20);
            $table->unsignedTinyInteger('passing_score')->default(60);
            $table->string('status', 20)->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['level_id', 'status']);
            $table->index(['course_id', 'status']);
            $table->index(['chapter_id', 'status']);
        });

        Schema::create('questions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('quiz_id')->constrained('quizzes')->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->string('type', 20)->default('mcq');
            $table->text('prompt');
            $table->text('explanation')->default('');
            $table->unsignedTinyInteger('points')->default(1);
            $table->string('status', 20)->default('published');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['quiz_id', 'position']);
            $table->index(['quiz_id', 'status']);
        });

        Schema::create('answers', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('question_id')->constrained('questions')->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->text('label');
            $table->boolean('is_correct')->default(false);
            $table->timestamps();

            $table->index(['question_id', 'position']);
        });

        Schema::create('fiches', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('level_id')->nullable()->constrained('levels')->nullOnDelete();
            $table->foreignUuid('course_id')->nullable()->constrained('courses')->nullOnDelete();
            $table->foreignUuid('chapter_id')->nullable()->constrained('chapters')->nullOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('title', 200);
            $table->text('summary')->default('');
            $table->longText('content_html')->default('');
            $table->json('key_points')->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->string('status', 20)->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['level_id', 'status', 'position']);
            $table->index(['chapter_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fiches');
        Schema::dropIfExists('answers');
        Schema::dropIfExists('questions');
        Schema::dropIfExists('quizzes');
    }
};
