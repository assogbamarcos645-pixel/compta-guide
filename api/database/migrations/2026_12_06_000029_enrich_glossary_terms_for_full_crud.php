<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('glossary_terms', function (Blueprint $table): void {
            $table->foreignUuid('category_id')->nullable()->after('level_id')->constrained('categories')->nullOnDelete();
            $table->text('example')->default('')->after('definition');

            $table->index('term');
            $table->index(['category_id', 'status']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("CREATE INDEX IF NOT EXISTS idx_glossary_terms_fts ON glossary_terms USING GIN (to_tsvector('french', coalesce(term, '') || ' ' || coalesce(definition, '')))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('DROP INDEX IF EXISTS idx_glossary_terms_fts');
        }

        Schema::table('glossary_terms', function (Blueprint $table): void {
            $table->dropIndex(['term']);
            $table->dropIndex(['category_id', 'status']);
            $table->dropConstrainedForeignId('category_id');
            $table->dropColumn('example');
        });
    }
};
