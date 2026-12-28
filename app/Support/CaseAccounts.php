<?php

namespace App\Support;

use App\Models\User;

class CaseAccounts
{
    /**
     * Standard accounts used by the cafe case study.
     *
     * @var array<int, array{code: string, name: string, type: string}>
     */
    public const CORE = [
        ['code' => '110000', 'name' => 'Kas', 'type' => 'asset_cash'],
        ['code' => '111000', 'name' => 'Kas di Bank', 'type' => 'asset_cash'],
        ['code' => '120000', 'name' => 'Piutang Usaha', 'type' => 'asset_receivable'],
        ['code' => '210000', 'name' => 'Utang Usaha', 'type' => 'liability_payable'],
        ['code' => '310000', 'name' => 'Modal Disetor', 'type' => 'equity'],
        ['code' => '510000', 'name' => 'Harga Pokok Penjualan', 'type' => 'expense_direct_cost'],
        ['code' => '520000', 'name' => 'Beban Gaji', 'type' => 'expense'],
        ['code' => '530000', 'name' => 'Beban Sewa', 'type' => 'expense'],
        ['code' => '540000', 'name' => 'Beban Listrik dan Air', 'type' => 'expense'],
        ['code' => '550000', 'name' => 'Beban Penyusutan', 'type' => 'expense_depreciation'],
    ];

    /**
     * Extra accounts created for the cafe case study.
     *
     * @var array<int, array{code: string, name: string, type: string}>
     */
    public const CAFE = [
        ['code' => '131000', 'name' => 'Perlengkapan Kafe', 'type' => 'asset_current'],
        ['code' => '141000', 'name' => 'Asuransi Dibayar di Muka', 'type' => 'asset_prepayments'],
        ['code' => '151000', 'name' => 'Peralatan Kafe', 'type' => 'asset_fixed'],
        ['code' => '152000', 'name' => 'Akumulasi Penyusutan Peralatan', 'type' => 'asset_non_current'],
        ['code' => '330000', 'name' => 'Prive', 'type' => 'equity'],
        ['code' => '411000', 'name' => 'Penjualan Kafe', 'type' => 'income'],
        ['code' => '570000', 'name' => 'Beban Asuransi', 'type' => 'expense'],
    ];

    /**
     * @return array<int, array{code: string, name: string, type: string}>
     */
    public static function all(): array
    {
        return [...self::CORE, ...self::CAFE];
    }

    public static function ensureFor(User $user): void
    {
        foreach (self::all() as $account) {
            $user->accounts()->firstOrCreate(
                ['code' => $account['code']],
                ['name' => $account['name'], 'type' => $account['type']],
            );
        }
    }
}
