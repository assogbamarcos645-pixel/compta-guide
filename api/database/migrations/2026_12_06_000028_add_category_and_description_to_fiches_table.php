<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fiches', function (Blueprint $table): void {
            $table->foreignUuid('category_id')->nullable()->after('chapter_id')->constrained('categories')->nullOnDelete();
            $table->text('description')->default('')->after('summary');

            $table->index(['category_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('fiches', function (Blueprint $table): void {
            $table->dropIndex(['category_id', 'status']);
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn('description');
        });
    }
};
