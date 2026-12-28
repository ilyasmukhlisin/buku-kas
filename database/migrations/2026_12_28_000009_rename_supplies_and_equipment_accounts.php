<?php

use App\Models\Account;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        Account::query()
            ->where('code', '131000')
            ->where('name', 'Perlengkapan Kafe')
            ->update(['name' => 'Perlengkapan']);

        Account::query()
            ->where('code', '151000')
            ->where('name', 'Peralatan Kafe')
            ->update(['name' => 'Peralatan']);
    }

    public function down(): void
    {
        Account::query()
            ->where('code', '131000')
            ->where('name', 'Perlengkapan')
            ->update(['name' => 'Perlengkapan Kafe']);

        Account::query()
            ->where('code', '151000')
            ->where('name', 'Peralatan')
            ->update(['name' => 'Peralatan Kafe']);
    }
};
