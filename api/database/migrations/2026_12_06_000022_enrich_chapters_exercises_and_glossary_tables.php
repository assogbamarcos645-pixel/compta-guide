<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('chapters', function (Blueprint $table): void {
            $table->foreignUuid('course_id')->nullable()->after('level_id')->constrained('courses')->nullOnDelete();
            $table->string('status', 20)->default('published')->after('published');
            $table->timestamp('published_at')->nullable()->after('status');
            $table->softDeletes();

            $table->index(['course_id', 'status', 'position']);
        });

        Schema::table('exercises', function (Blueprint $table): void {
            $table->foreignUuid('course_id')->nullable()->after('level_id')->constrained('courses')->nullOnDelete();
            $table->foreignUuid('chapter_id')->nullable()->after('course_id')->constrained('chapters')->nullOnDelete();
            $table->string('status', 20)->default('published')->after('published');
            $table->timestamp('published_at')->nullable()->after('status');
            $table->softDeletes();

            $table->index(['course_id', 'status', 'position']);
            $table->index(['chapter_id', 'status']);
        });

        Schema::table('glossary_terms', function (Blueprint $table): void {
            $table->string('slug', 160)->nullable()->after('term');
            $table->string('status', 20)->default('published')->after('published');
            $table->softDeletes();

            $table->unique(['level_id', 'slug']);
            $table->index(['level_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('glossary_terms', function (Blueprint $table): void {
            $table->dropUnique(['level_id', 'slug']);
            $table->dropIndex(['level_id', 'status']);
            $table->dropSoftDeletes();
            $table->dropColumn(['slug', 'status']);
        });

        Schema::table('exercises', function (Blueprint $table): void {
            $table->dropIndex(['course_id', 'status', 'position']);
            $table->dropIndex(['chapter_id', 'status']);
            $table->dropConstrainedForeignId('chapter_id');
            $table->dropConstrainedForeignId('course_id');
            $table->dropSoftDeletes();
            $table->dropColumn(['status', 'published_at']);
        });

        Schema::table('chapters', function (Blueprint $table): void {
            $table->dropIndex(['course_id', 'status', 'position']);
            $table->dropConstrainedForeignId('course_id');
            $table->dropSoftDeletes();
            $table->dropColumn(['status', 'published_at']);
        });
    }
};
