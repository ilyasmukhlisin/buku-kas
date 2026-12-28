<?php

namespace App\Support;

/**
 * Account types follow Odoo's chart of accounts so reports group the same way.
 */
class AccountTypes
{
    public const TYPES = [
        'asset_receivable' => ['label' => 'Piutang Usaha', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'asset_cash' => ['label' => 'Kas dan Bank', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'asset_current' => ['label' => 'Aset Lancar', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'asset_non_current' => ['label' => 'Aset Tidak Lancar', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'asset_prepayments' => ['label' => 'Beban Dibayar di Muka', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'asset_fixed' => ['label' => 'Aset Tetap', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Aset', 'normal' => 'debit'],
        'liability_payable' => ['label' => 'Utang Usaha', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Liabilitas', 'normal' => 'credit'],
        'liability_credit_card' => ['label' => 'Kartu Kredit', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Liabilitas', 'normal' => 'credit'],
        'liability_current' => ['label' => 'Liabilitas Jangka Pendek', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Liabilitas', 'normal' => 'credit'],
        'liability_non_current' => ['label' => 'Liabilitas Jangka Panjang', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Liabilitas', 'normal' => 'credit'],
        'equity' => ['label' => 'Ekuitas', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Ekuitas', 'normal' => 'credit'],
        'equity_unaffected' => ['label' => 'Laba Tahun Berjalan', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Ekuitas', 'normal' => 'credit'],
        'equity_retained' => ['label' => 'Laba Ditahan', 'report' => 'Neraca', 'report_key' => 'balance_sheet', 'category' => 'Ekuitas', 'normal' => 'credit'],
        'income' => ['label' => 'Pendapatan', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Pendapatan', 'normal' => 'credit'],
        'income_other' => ['label' => 'Pendapatan Lain', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Pendapatan', 'normal' => 'credit'],
        'expense' => ['label' => 'Beban', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Beban', 'normal' => 'debit'],
        'expense_depreciation' => ['label' => 'Penyusutan', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Beban', 'normal' => 'debit'],
        'expense_direct_cost' => ['label' => 'Harga Pokok Penjualan', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Beban', 'normal' => 'debit'],
        'expense_other' => ['label' => 'Beban Lain', 'report' => 'Laba Rugi', 'report_key' => 'profit_loss', 'category' => 'Beban', 'normal' => 'debit'],
        'off_balance' => ['label' => 'Di Luar Neraca', 'report' => 'Lainnya', 'report_key' => 'other', 'category' => 'Lainnya', 'normal' => 'debit'],
    ];

    public static function isAsset(string $type): bool
    {
        return str_starts_with($type, 'asset_');
    }

    public static function isLiability(string $type): bool
    {
        return str_starts_with($type, 'liability_');
    }

    public static function isEquity(string $type): bool
    {
        return str_starts_with($type, 'equity');
    }

    public static function isIncome(string $type): bool
    {
        return str_starts_with($type, 'income');
    }

    public static function isExpense(string $type): bool
    {
        return str_starts_with($type, 'expense');
    }

    public static function normal(string $type): string
    {
        return self::TYPES[$type]['normal'] ?? 'debit';
    }

    /**
     * Default chart of accounts created for each new user.
     *
     * @return array<int, array{code: string, name: string, type: string}>
     */
    public static function defaultChart(): array
    {
        return [
            ['code' => '110000', 'name' => 'Kas', 'type' => 'asset_cash'],
            ['code' => '111000', 'name' => 'Kas di Bank', 'type' => 'asset_cash'],
            ['code' => '120000', 'name' => 'Piutang Usaha', 'type' => 'asset_receivable'],
            ['code' => '130000', 'name' => 'Persediaan', 'type' => 'asset_current'],
            ['code' => '140000', 'name' => 'Aset Lancar Lain', 'type' => 'asset_current'],
            ['code' => '150000', 'name' => 'Aset Tetap', 'type' => 'asset_fixed'],
            ['code' => '210000', 'name' => 'Utang Usaha', 'type' => 'liability_payable'],
            ['code' => '220000', 'name' => 'Utang Pajak', 'type' => 'liability_current'],
            ['code' => '310000', 'name' => 'Modal Disetor', 'type' => 'equity'],
            ['code' => '320000', 'name' => 'Laba Ditahan', 'type' => 'equity_retained'],
            ['code' => '410000', 'name' => 'Penjualan Barang', 'type' => 'income'],
            ['code' => '420000', 'name' => 'Penjualan Jasa', 'type' => 'income'],
            ['code' => '490000', 'name' => 'Pendapatan Lain', 'type' => 'income_other'],
            ['code' => '510000', 'name' => 'Harga Pokok Penjualan', 'type' => 'expense_direct_cost'],
            ['code' => '520000', 'name' => 'Beban Gaji', 'type' => 'expense'],
            ['code' => '530000', 'name' => 'Beban Sewa', 'type' => 'expense'],
            ['code' => '540000', 'name' => 'Beban Listrik dan Air', 'type' => 'expense'],
            ['code' => '550000', 'name' => 'Beban Penyusutan', 'type' => 'expense_depreciation'],
            ['code' => '590000', 'name' => 'Beban Lain', 'type' => 'expense_other'],
        ];
    }
}
