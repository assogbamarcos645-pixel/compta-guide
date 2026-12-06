<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('exercises', function (Blueprint $table): void {
            $table->foreignUuid('category_id')->nullable()->after('chapter_id')->constrained('categories')->nullOnDelete();
            $table->longText('statement_html')->default('')->after('context');
            $table->longText('correction_html')->default('')->after('statement_html');
            $table->boolean('correction_public')->default(false)->after('correction_html');

            $table->index(['category_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('exercises', function (Blueprint $table): void {
            $table->dropIndex(['category_id', 'status']);
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn(['statement_html', 'correction_html', 'correction_public']);
        });
    }
};
