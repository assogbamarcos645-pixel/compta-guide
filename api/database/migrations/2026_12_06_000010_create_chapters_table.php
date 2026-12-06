<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chapters', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('level_id', 10);
            $table->string('slug', 100);
            $table->unsignedInteger('position')->default(0);
            $table->string('title', 200);
            $table->text('summary')->default('');
            $table->unsignedSmallInteger('minutes')->default(10);
            $table->boolean('is_key')->default(false);
            $table->longText('content_html')->default('');
            $table->json('recap')->nullable();
            $table->boolean('published')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['level_id', 'slug']);
            $table->index(['level_id', 'published', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chapters');
    }
};
