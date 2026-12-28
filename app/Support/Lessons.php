<?php

namespace App\Support;

class Lessons
{
    public const SLUGS = [
        'persamaan-dasar',
        'akun-dan-tipe',
        'debit-kredit',
        'jurnal-umum',
        'buku-besar',
        'neraca-saldo',
        'penjualan-tunai',
        'penjualan-kredit',
        'beban-operasional',
        'penyusutan',
        'beban-dibayar-di-muka',
        'laba-rugi',
        'neraca',
        'latihan-akhir',
    ];

    public static function exists(string $slug): bool
    {
        return in_array($slug, self::SLUGS, true);
    }
}
