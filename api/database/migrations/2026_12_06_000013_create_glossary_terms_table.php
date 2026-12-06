<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('glossary_terms', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('level_id', 10);
            $table->string('term', 160);
            $table->string('account_ref', 40)->default('');
            $table->text('definition')->default('');
            $table->boolean('published')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['level_id', 'term']);
            $table->index(['level_id', 'published', 'term']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('glossary_terms');
    }
};
