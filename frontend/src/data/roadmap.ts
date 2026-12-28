export type LessonExample = {
  caption?: string
  lines: { account: string; debit?: number; credit?: number }[]
}

export type Lesson = {
  slug: string
  title: string
  summary: string
  sections: { heading: string; body: string[] }[]
  example?: LessonExample
  practice?: { prompt: string }
}

export type Stage = {
  id: string
  title: string
  description: string
  lessons: Lesson[]
}

export const ROADMAP: Stage[] = [
  {
    id: "dasar",
    title: "Dasar-dasar akuntansi",
    description: "Kenali aset, utang, modal, dan aturan debit-kredit.",
    lessons: [
      {
        slug: "persamaan-dasar",
        title: "Persamaan dasar akuntansi",
        summary: "Aset = Liabilitas + Ekuitas, dasar semua laporan keuangan.",
        sections: [
          {
            heading: "Apa yang dicatat akuntansi?",
            body: [
              "Akuntansi mencatat setiap kejadian yang mengubah nilai usaha. Kejadian itu harus bisa diukur dengan uang, misalnya membayar sewa, menjual jasa, atau mengambil pinjaman.",
              "Semua catatan berangkat dari satu persamaan: Aset = Liabilitas + Ekuitas. Aset adalah yang dimiliki usaha, liabilitas adalah utang, dan ekuitas adalah hak pemilik.",
            ],
          },
          {
            heading: "Contoh sederhana",
            body: [
              "Kamu menyetor Rp 5.000.000 ke rekening usaha. Kas (aset) bertambah Rp 5.000.000 dan modal pemilik (ekuitas) bertambah Rp 5.000.000. Persamaan tetap seimbang.",
              "Jika usaha meminjam Rp 2.000.000 dari bank, kas bertambah Rp 2.000.000 dan utang bank (liabilitas) bertambah Rp 2.000.000.",
            ],
          },
        ],
        example: {
          caption: "Setoran modal awal ke kas usaha",
          lines: [
            { account: "110000 Kas dan Bank", debit: 5000000 },
            { account: "310000 Modal Disetor", credit: 5000000 },
          ],
        },
        practice: {
          prompt: "Usaha membeli peralatan Rp 3.000.000 secara tunai. Akun apa yang bertambah dan berkurang? Catat jurnalnya. Petunjuk: kas berkurang, aset tetap bertambah.",
        },
      },
      {
        slug: "akun-dan-tipe",
        title: "Akun dan tipe akun",
        summary: "Setiap akun punya tipe dan saldo normal.",
        sections: [
          {
            heading: "Kelompok akun",
            body: [
              "Akun adalah wadah untuk mengelompokkan transaksi. Mim Akunting memakai tipe akun yang sama dengan Odoo, dikelompokkan menjadi aset, liabilitas, ekuitas, pendapatan, dan beban.",
              "Kamu langsung mendapat 18 akun standar saat mendaftar. Kamu bisa menambah, mengubah, atau menghapus akun di menu Akun.",
            ],
          },
          {
            heading: "Saldo normal",
            body: [
              "Setiap tipe akun punya saldo normal. Aset dan beban bersaldo normal debit. Liabilitas, ekuitas, dan pendapatan bersaldo normal kredit.",
              "Saldo normal membantu kamu tahu ke sisi mana akun bertambah: aset bertambah di debit, sedangkan pendapatan bertambah di kredit.",
            ],
          },
        ],
        practice: {
          prompt: "Buka menu Akun. Temukan tiga akun aset dan tiga akun beban. Perhatikan tipe dan kelompoknya.",
        },
      },
      {
        slug: "debit-kredit",
        title: "Aturan debit dan kredit",
        summary: "Debit dan kredit adalah arah pencatatan, bukan nilai baik atau buruk.",
        sections: [
          {
            heading: "Arah pencatatan",
            body: [
              "Setiap transaksi mencatat debit dan kredit dengan nilai yang sama. Total debit harus selalu sama dengan total kredit.",
              "Untuk menambah akun: aset dan beban bertambah di debit; liabilitas, ekuitas, dan pendapatan bertambah di kredit. Untuk mengurangi akun, pakai sisi sebaliknya.",
            ],
          },
        ],
        example: {
          caption: "Membayar utang usaha Rp 1.000.000 tunai",
          lines: [
            { account: "210000 Utang Usaha", debit: 1000000 },
            { account: "110000 Kas dan Bank", credit: 1000000 },
          ],
        },
        practice: {
          prompt: "Beli perlengkapan Rp 500.000 secara kredit. Tentukan akun yang didebit dan dikredit, lalu catat jurnalnya.",
        },
      },
    ],
  },
  {
    id: "jurnal",
    title: "Jurnal dan buku besar",
    description: "Catat transaksi, kumpulkan per akun, lalu uji keseimbangannya.",
    lessons: [
      {
        slug: "jurnal-umum",
        title: "Jurnal umum",
        summary: "Format jurnal: tanggal, akun, debit, dan kredit.",
        sections: [
          {
            heading: "Catatan pertama",
            body: [
              "Jurnal umum adalah catatan pertama setiap transaksi. Satu jurnal berisi tanggal, keterangan singkat, dan baris akun. Baris yang didebit ditulis lebih dulu, lalu baris yang dikredit.",
              "Jurnal disebut seimbang jika total debit sama dengan total kredit. Di Mim Akunting, total dan selisih tampil langsung saat kamu mengisi baris.",
            ],
          },
        ],
        example: {
          caption: "Jasa selesai dan dibayar tunai Rp 800.000",
          lines: [
            { account: "110000 Kas dan Bank", debit: 800000 },
            { account: "420000 Penjualan Jasa", credit: 800000 },
          ],
        },
        practice: {
          prompt: "Catat jurnal untuk setoran modal Rp 10.000.000 ke kas usaha. Buka menu Jurnal, lalu pilih Jurnal baru.",
        },
      },
      {
        slug: "buku-besar",
        title: "Buku besar",
        summary: "Semua baris jurnal dikumpulkan per akun.",
        sections: [
          {
            heading: "Dari jurnal ke buku besar",
            body: [
              "Buku besar adalah kumpulan transaksi untuk satu akun. Setiap baris jurnal masuk ke buku besar akun yang sesuai.",
              "Saldo berjalan dihitung dari saldo awal, ditambah debit, lalu dikurangi kredit. Dengan begitu kamu bisa melihat bagaimana saldo sebuah akun berubah dari waktu ke waktu.",
            ],
          },
        ],
        practice: {
          prompt: "Setelah mencatat jurnal setoran modal, buka Laporan lalu Buku besar. Pilih akun Kas dan Bank, lalu periksa saldonya.",
        },
      },
      {
        slug: "neraca-saldo",
        title: "Neraca saldo",
        summary: "Uji apakah total debit dan kredit semua akun sudah sama.",
        sections: [
          {
            heading: "Uji keseimbangan",
            body: [
              "Neraca saldo merangkum saldo akhir setiap akun pada satu periode. Akun bersaldo debit ditulis di kolom debit, akun bersaldo kredit ditulis di kolom kredit.",
              "Tujuan utamanya adalah memastikan total debit dan total kredit sama. Jika berbeda, ada jurnal yang perlu diperiksa.",
            ],
          },
        ],
        practice: {
          prompt: "Buka Laporan lalu Neraca saldo. Pastikan ada tanda Seimbang setelah kamu mencatat beberapa transaksi.",
        },
      },
    ],
  },
  {
    id: "transaksi",
    title: "Transaksi usaha sehari-hari",
    description: "Penjualan tunai, penjualan kredit, piutang, utang, dan beban.",
    lessons: [
      {
        slug: "penjualan-tunai",
        title: "Penjualan tunai dan harga pokok penjualan",
        summary: "Penjualan tunai menambah kas; barang yang terjual menjadi beban.",
        sections: [
          {
            heading: "Menjual barang dagangan",
            body: [
              "Penjualan tunai menambah kas dan pendapatan. Jika usaha menjual barang dagangan, harga pokok barang yang terjual juga dicatat sebagai beban dan mengurangi persediaan.",
              "Contoh: menjual barang dagangan Rp 1.000.000 tunai dengan harga pokok Rp 600.000.",
            ],
          },
        ],
        example: {
          caption: "Penjualan tunai Rp 1.000.000 dan harga pokok Rp 600.000",
          lines: [
            { account: "110000 Kas dan Bank", debit: 1000000 },
            { account: "410000 Penjualan Barang", credit: 1000000 },
            { account: "510000 Harga Pokok Penjualan", debit: 600000 },
            { account: "130000 Persediaan", credit: 600000 },
          ],
        },
        practice: {
          prompt: "Jual jasa Rp 750.000 tunai. Catat jurnalnya, lalu cek laporan laba rugi.",
        },
      },
      {
        slug: "penjualan-kredit",
        title: "Penjualan kredit, piutang, dan utang usaha",
        summary: "Penjualan kredit menambah piutang sampai pelanggan membayar.",
        sections: [
          {
            heading: "Piutang usaha",
            body: [
              "Penjualan kredit tidak langsung menambah kas. Pendapatan tetap dicatat, tetapi tagihannya masuk ke piutang usaha. Saat pelanggan membayar, kas bertambah dan piutang berkurang.",
              "Pembelian kredit bekerja dengan cara serupa: persediaan atau beban bertambah, lalu utang usaha muncul sampai kamu membayarnya.",
            ],
          },
        ],
        example: {
          caption: "Penjualan kredit Rp 2.000.000",
          lines: [
            { account: "120000 Piutang Usaha", debit: 2000000 },
            { account: "410000 Penjualan Barang", credit: 2000000 },
          ],
        },
        practice: {
          prompt: "Catat dua jurnal: (1) jual kredit Rp 1.500.000, (2) pelanggan melunasi utangnya Rp 1.500.000 tunai.",
        },
      },
      {
        slug: "beban-operasional",
        title: "Beban operasional",
        summary: "Gaji, sewa, listrik, dan biaya lain untuk menjalankan usaha.",
        sections: [
          {
            heading: "Mencatat beban",
            body: [
              "Beban adalah biaya untuk menjalankan usaha. Mencatat beban berarti menambah akun beban di debit dan mengurangi kas di kredit (jika dibayar tunai).",
              "Beban mengurangi laba. Di laporan laba rugi, total beban dikurangkan dari total pendapatan.",
            ],
          },
        ],
        example: {
          caption: "Membayar sewa bulan ini Rp 1.200.000",
          lines: [
            { account: "530000 Beban Sewa", debit: 1200000 },
            { account: "110000 Kas dan Bank", credit: 1200000 },
          ],
        },
        practice: {
          prompt: "Bayar gaji karyawan Rp 2.000.000 tunai. Catat jurnalnya.",
        },
      },
    ],
  },
  {
    id: "penyesuaian",
    title: "Penyesuaian akhir periode",
    description: "Penyusutan aset dan beban yang dibayar di muka.",
    lessons: [
      {
        slug: "penyusutan",
        title: "Penyusutan aset tetap",
        summary: "Membagi biaya aset tetap ke masa manfaatnya.",
        sections: [
          {
            heading: "Akumulasi penyusutan",
            body: [
              "Aset tetap seperti peralatan dipakai bertahun-tahun. Biayanya dibagi ke setiap periode sebagai beban penyusutan. Akumulasi penyusutan adalah akun lawan aset yang saldonya kredit.",
              "Saat mencatat penyusutan, debit Beban Penyusutan dan kredit Akumulasi Penyusutan. Jika akun Akumulasi Penyusutan belum ada, buat di menu Akun dengan kode 151000 dan tipe Aset Tidak Lancar.",
            ],
          },
        ],
        example: {
          caption: "Penyusutan peralatan Rp 250.000 per bulan",
          lines: [
            { account: "550000 Beban Penyusutan", debit: 250000 },
            { account: "151000 Akumulasi Penyusutan", credit: 250000 },
          ],
        },
        practice: {
          prompt: "Buat akun Akumulasi Penyusutan (kode 151000, tipe Aset Tidak Lancar), lalu catat penyusutan Rp 250.000.",
        },
      },
      {
        slug: "beban-dibayar-di-muka",
        title: "Beban dibayar di muka",
        summary: "Bayar di awal, catat sebagai aset, lalu jadikan beban tiap bulan.",
        sections: [
          {
            heading: "Membayar untuk masa depan",
            body: [
              "Saat membayar sewa atau asuransi untuk beberapa bulan di muka, manfaatnya belum habis. Karena itu pembayaran dicatat sebagai aset Beban Dibayar di Muka.",
              "Setiap bulan, sebagian aset itu berubah menjadi beban. Contoh: asuransi Rp 1.200.000 untuk 12 bulan dicatat sebagai aset, lalu tiap bulan Rp 100.000 dicatat sebagai beban asuransi.",
            ],
          },
        ],
        example: {
          caption: "Membayar asuransi satu tahun di muka Rp 1.200.000",
          lines: [
            { account: "140000 Aset Lancar Lain", debit: 1200000 },
            { account: "110000 Kas dan Bank", credit: 1200000 },
          ],
        },
        practice: {
          prompt: "Buat akun Beban Dibayar di Muka (tipe Beban Dibayar di Muka) dan Beban Asuransi (tipe Beban). Catat pembayaran di muka Rp 1.200.000, lalu catat penyesuaian bulanan Rp 100.000.",
        },
      },
    ],
  },
  {
    id: "laporan",
    title: "Laporan keuangan",
    description: "Baca laba rugi, neraca, dan uji pemahamanmu.",
    lessons: [
      {
        slug: "laba-rugi",
        title: "Laporan laba rugi",
        summary: "Pendapatan dikurangi beban sama dengan laba bersih.",
        sections: [
          {
            heading: "Kinerja satu periode",
            body: [
              "Laporan laba rugi menunjukkan kinerja usaha dalam satu periode. Isinya total pendapatan dikurangi total beban.",
              "Jika hasilnya positif disebut laba bersih. Jika negatif disebut rugi bersih. Semua angkanya berasal dari akun pendapatan dan beban di jurnal.",
            ],
          },
        ],
        practice: {
          prompt: "Buka Laporan lalu Laba rugi. Atur tanggal awal dan akhir, lalu cocokkan total pendapatan dan beban dengan jurnal terakhirmu.",
        },
      },
      {
        slug: "neraca",
        title: "Neraca",
        summary: "Potret aset, liabilitas, dan ekuitas pada satu tanggal.",
        sections: [
          {
            heading: "Posisi keuangan",
            body: [
              "Neraca menunjukkan posisi keuangan pada satu tanggal. Aset selalu sama dengan liabilitas ditambah ekuitas.",
              "Laba bersih yang belum ditutup masuk ke ekuitas sebagai laba tahun berjalan. Mim Akunting menambahkannya otomatis, jadi kamu tidak perlu membuat jurnal penutup agar neraca tetap seimbang.",
            ],
          },
        ],
        practice: {
          prompt: "Buka Laporan lalu Neraca. Pastikan bagian bawah bertanda Seimbang.",
        },
      },
      {
        slug: "latihan-akhir",
        title: "Latihan akhir",
        summary: "Catat satu bulan transaksi, lalu periksa laporanmu.",
        sections: [
          {
            heading: "Studi kasus usaha jasa",
            body: [
              "Bayangkan kamu membuka usaha jasa konsultan. Catat transaksi bulan Desember 2026 berikut di Mim Akunting:",
              "1. 1 Des: setor modal Rp 20.000.000 ke kas usaha.",
              "2. 3 Des: beli peralatan kantor tunai Rp 5.000.000.",
              "3. 5 Des: selesaikan jasa dan terima tunai Rp 4.000.000.",
              "4. 10 Des: bayar sewa bulan Desember Rp 1.500.000.",
              "5. 15 Des: selesaikan jasa Rp 6.000.000, dibayar bulan depan.",
              "6. 20 Des: bayar gaji Rp 2.000.000.",
              "7. 28 Des: catat penyusutan peralatan Rp 100.000.",
            ],
          },
          {
            heading: "Periksa hasilnya",
            body: [
              "Setelah semua jurnal seimbang, buka buku besar, neraca saldo, laba rugi, dan neraca. Laba bersih seharusnya Rp 6.400.000 dan total aset Rp 26.400.000.",
            ],
          },
        ],
        practice: {
          prompt: "Catat ketujuh transaksi di atas. Jika ada akun yang belum tersedia, buat dulu di menu Akun.",
        },
      },
    ],
  },
]

export const ALL_LESSONS = ROADMAP.flatMap((stage) =>
  stage.lessons.map((lesson) => ({ stage, lesson }))
)

export function findLesson(slug: string) {
  return ALL_LESSONS.find((item) => item.lesson.slug === slug)
}
