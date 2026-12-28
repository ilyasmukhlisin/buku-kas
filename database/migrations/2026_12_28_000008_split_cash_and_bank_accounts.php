<?php

use App\Models\Account;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        Account::query()
            ->where('code', '110000')
            ->where('name', 'Kas dan Bank')
            ->update(['name' => 'Kas']);

        User::query()->each(function (User $user): void {
            $user->accounts()->firstOrCreate(
                ['code' => '111000'],
                ['name' => 'Kas di Bank', 'type' => 'asset_cash'],
            );
        });
    }

    public function down(): void
    {
        Account::query()
            ->where('code', '110000')
            ->where('name', 'Kas')
            ->update(['name' => 'Kas dan Bank']);
    }
};
