<?php

use App\Support\CaseAccounts;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        foreach (DB::table('users')->pluck('id') as $userId) {
            foreach (CaseAccounts::CAFE as $account) {
                DB::table('accounts')->insertOrIgnore([
                    'user_id' => $userId,
                    'code' => $account['code'],
                    'name' => $account['name'],
                    'type' => $account['type'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        // Seeded data is kept so journal lines that use these accounts are not removed.
    }
};
