<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('journal_entries', function (Blueprint $table) {
            $table->string('lesson_slug', 100)->nullable()->after('reference');
            $table->unique(['user_id', 'lesson_slug']);
        });
    }

    public function down(): void
    {
        Schema::table('journal_entries', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'lesson_slug']);
            $table->dropColumn('lesson_slug');
        });
    }
};
