<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('slug', 100)->unique();
            $table->string('name', 140);
            $table->text('description')->default('');
            $table->unsignedInteger('position')->default(0);
            $table->string('status', 20)->default('published');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'position']);
        });

        Schema::create('levels', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('code', 10)->unique();
            $table->string('slug', 100)->unique();
            $table->string('short_name', 60);
            $table->string('name', 160);
            $table->string('subtitle', 255)->default('');
            $table->unsignedInteger('position')->default(0);
            $table->string('status', 20)->default('published');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'position']);
        });

        Schema::create('courses', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('level_id')->constrained('levels')->restrictOnDelete();
            $table->foreignUuid('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('title', 200);
            $table->text('summary')->default('');
            $table->longText('description')->default('');
            $table->unsignedInteger('position')->default(0);
            $table->string('status', 20)->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['level_id', 'status', 'position']);
            $table->index(['category_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
        Schema::dropIfExists('levels');
        Schema::dropIfExists('categories');
    }
};
