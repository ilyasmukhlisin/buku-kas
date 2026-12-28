# Panduan Konten Belajar (`/learn`)

Semua bab dan materi belajar dimuat otomatis dari file JSON bernomor di folder ini (baik oleh frontend Vite maupun backend Laravel `app/Support/Lessons.php`).

## Konvensi penamaan file

- **Bab:** `XX-nama-bab.json` (contoh: `01-modal-dan-akun.json`)
- **Materi / Misi:** `XX-YY-nama-materi.json` (contoh: `01-01-persamaan-dasar.json`)

Cukup tambah atau ubah file JSON lalu reload, tidak perlu mengedit file kode apa pun.

## Format Bab (`01-nama-bab.json`)

```json
{
  "id": "modal-dan-akun",
  "title": "Modal dan akun kafe",
  "description": "Memberi nama kafe, menyetor modal, dan mengenal akun yang dipakai."
}
```

## Format Materi (`01-01-nama-materi.json`)

```json
{
  "slug": "persamaan-dasar",
  "title": "Modal awal dari tabungan pribadi",
  "summary": "Memberi nama kafe dan mencatat setoran modal pertama.",
  "date": "2027-01-01",
  "description": "Setoran modal awal {cafe}",
  "story": [
    {
      "type": "paragraph",
      "text": "Cerita transaksi... Gunakan {cafe} untuk nama kafe milik pengguna."
    },
    {
      "type": "journalTable",
      "caption": "Contoh jurnal: ...",
      "note": "(Keterangan singkat jurnal)",
      "lines": [
        { "code": "110000", "account": "Kas dan Bank", "debit": 10000000, "credit": null },
        { "code": "310000", "account": "Modal Disetor", "debit": null, "credit": 10000000 }
      ]
    }
  ],
  "exercise": {
    "prompt": "Instruksi latihan jurnal...",
    "notePlaceholder": "(Contoh: Setoran modal awal {cafe})",
    "lines": [
      { "code": "110000", "account": "Kas dan Bank", "debit": 50000000 },
      { "code": "310000", "account": "Modal Disetor", "credit": 50000000 }
    ]
  },
  "hints": [
    {
      "text": "Petunjuk pertama tanpa nominal.",
      "table": {
        "caption": "Akun yang terlibat",
        "lines": [
          { "code": "110000", "account": "Kas dan Bank", "debit": "xxx", "credit": null },
          { "code": "310000", "account": "Modal Disetor", "debit": null, "credit": "xxx" }
        ]
      }
    },
    {
      "text": "Petunjuk kedua dengan nominal dan tanggal."
    }
  ],
  "revealNote": "Penjelasan singkat jawaban benar.",
  "after": [
    "Ringkasan setelah jurnal berhasil dicatat."
  ]
}
```

## Catatan

- Mendukung jurnal multi-akun (2, 3, 4, atau lebih baris di `exercise.lines`).
- Gunakan `{{{roadmap1_nama_warkop}}}` atau `{cafe}` di teks JSON untuk menampilkan nama warkop yang tersimpan di database (`case_studies.cafe_name`).
- Gunakan `"debit": "xxx"` atau `"credit": "xxx"` pada `hints[].table.lines` untuk menyembunyikan nominal.
- Field `setup` bersifat opsional (dipakai di misi pertama untuk memberi nama warkop dan pertanyaan pemanasan). Semua materi setelah materi yang memiliki `setup.nameStep` akan tetap terkunci sampai pengguna mengisi nama warkop.
