import { Link } from "react-router-dom"
import {
  ArrowRight,
  BookOpen,
  ChartColumn,
  Check,
  GraduationCap,
  Lightbulb,
  NotebookPen,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { ALL_LESSONS, ROADMAP } from "@/data/roadmap"
import { formatDate, formatMoney } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SiteFooter } from "@/components/SiteFooter"

const FEATURES = [
  {
    icon: NotebookPen,
    title: "Jurnal berpasangan",
    text: "Debit dan kredit harus seimbang. Selisihnya langsung terlihat sebelum jurnal disimpan.",
    wide: false,
  },
  {
    icon: ChartColumn,
    title: "Laporan keuangan",
    text: "Neraca, laba rugi, neraca saldo, dan buku besar dihitung dari jurnal yang sama.",
    wide: false,
  },
  {
    icon: GraduationCap,
    title: `Roadmap ${ALL_LESSONS.length} pelajaran`,
    text: "Materi bertahap dari persamaan dasar sampai laporan keuangan, lengkap dengan contoh jurnal dan latihan.",
    wide: true,
  },
  {
    icon: Lightbulb,
    title: "Mode edukasi",
    text: "Tambahkan soal latihan di setiap jurnal, lalu isi jawabanmu sebagai catatan.",
    wide: false,
  },
  {
    icon: BookOpen,
    title: "Akun standar siap pakai",
    text: "18 akun bawaan dengan tipe Odoo. Tambah atau sesuaikan akun kapan saja.",
    wide: false,
  },
]

const STEPS = [
  {
    title: "Buat akun",
    text: "Akun standar langsung tersedia. Tutorial singkat muncul saat pertama kali mendaftar, dan bisa dilewati.",
  },
  {
    title: "Catat transaksi",
    text: "Pilih akun, isi debit dan kredit, lalu simpan. Bisa juga tambah nomor referensi, keterangan, dan soal latihan.",
  },
  {
    title: "Periksa laporan",
    text: "Buka neraca, laba rugi, neraca saldo, atau buku besar untuk melihat hasil catatanmu.",
  },
]

const PREVIEW_LINES = [
  { code: "110000", account: "Kas dan Bank", debit: 5000000, credit: 0 },
  { code: "150000", account: "Aset Tetap", debit: 3000000, credit: 0 },
  { code: "310000", account: "Modal Disetor", debit: 0, credit: 8000000 },
]

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BookOpen className="size-4" />
      </span>
      Buku Kas
    </Link>
  )
}

function JournalPreview() {
  const totalDebit = PREVIEW_LINES.reduce((sum, line) => sum + line.debit, 0)
  const totalCredit = PREVIEW_LINES.reduce((sum, line) => sum + line.credit, 0)

  return (
    <div className="rounded-2xl bg-muted/50 p-3 sm:p-4">
      <div className="overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-foreground/10">
        <div className="flex items-start justify-between gap-3 border-b px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Jurnal baru</p>
            <p className="mt-1 font-medium">Setoran modal awal</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{formatDate("2026-12-01")}</p>
          </div>
          <Badge variant="secondary" className="shrink-0 text-muted-foreground">
            <Check />
            Seimbang
          </Badge>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 sm:pl-5">Akun</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="pr-4 text-right sm:pr-5">Kredit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PREVIEW_LINES.map((line) => (
              <TableRow key={line.code}>
                <TableCell className="pl-4 sm:pl-5">
                  <span className="block text-xs tabular-nums text-muted-foreground">{line.code}</span>
                  <span className="block">{line.account}</span>
                </TableCell>
                <TableCell className="text-right text-xs whitespace-nowrap tabular-nums sm:text-sm">
                  {line.debit ? formatMoney(line.debit) : "—"}
                </TableCell>
                <TableCell className="pr-4 text-right text-xs whitespace-nowrap tabular-nums sm:pr-5 sm:text-sm">
                  {line.credit ? formatMoney(line.credit) : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="pl-4 sm:pl-5">Total</TableCell>
              <TableCell className="text-right text-xs whitespace-nowrap tabular-nums sm:text-sm">
                {formatMoney(totalDebit)}
              </TableCell>
              <TableCell className="pr-4 text-right text-xs whitespace-nowrap tabular-nums sm:pr-5 sm:text-sm">
                {formatMoney(totalCredit)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  )
}

export function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Brand />

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Navigasi halaman">
            <a href="#fitur" className="hover:text-foreground">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-foreground">
              Cara kerja
            </a>
            <a href="#roadmap" className="hover:text-foreground">
              Roadmap
            </a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            {user ? (
              <Button asChild size="sm" className="h-10 px-3.5 sm:h-9">
                <Link to="/ringkasan">Buka aplikasi</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="h-10 px-3 sm:h-9">
                  <Link to="/login">Masuk</Link>
                </Button>
                <Button asChild size="sm" className="h-10 px-3.5 sm:h-9">
                  <Link to="/register">Buat akun</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="border-b">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pembukuan manual dan latihan akuntansi</p>
              <h1 className="mt-4 text-balance text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl lg:text-6xl">
                Belajar akuntansi lewat jurnal sungguhan.
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                Catat transaksi dengan debit dan kredit, lihat laporan keuangan langsung, dan ikuti roadmap{" "}
                {ALL_LESSONS.length} pelajaran dari nol.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="h-11 px-5 text-sm">
                  <Link to={user ? "/ringkasan" : "/register"}>
                    {user ? "Buka aplikasi" : "Buat akun"}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-11 px-5 text-sm">
                  <a href="#roadmap">Lihat roadmap</a>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Tutorial langkah demi langkah muncul saat pertama mendaftar.
              </p>
            </div>

            <JournalPreview />
          </div>
        </section>

        <section id="fitur" className="scroll-mt-16 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-muted-foreground">Fitur</p>
              <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Semua yang dibutuhkan untuk mulai membukukan.
              </h2>
            </div>

            <div className="mt-10 grid gap-x-12 gap-y-8 sm:mt-12 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.title} className={feature.wide ? "flex gap-4 sm:col-span-2" : "flex gap-4"}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                    <feature.icon className="size-4" />
                  </span>
                  <div className="max-w-xl">
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="scroll-mt-16 border-t py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-muted-foreground">Cara kerja</p>
              <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Dari transaksi ke laporan dalam tiga langkah.
              </h2>
            </div>

            <ol className="mt-10 grid gap-8 sm:mt-12 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t pt-5">
                  <span className="text-sm font-medium tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="roadmap" className="scroll-mt-16 border-t bg-muted/40 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16 lg:px-8">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Roadmap</p>
              <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Belajar akuntansi dari nol, satu pelajaran demi satu.
              </h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
                Lima tahap dan {ALL_LESSONS.length} pelajaran: mulai dari aset, utang, dan modal, lalu lanjut ke
                jurnal, penyesuaian, dan laporan keuangan.
              </p>
              <Button asChild className="mt-6 h-11 px-5 text-sm">
                <Link to={user ? "/belajar" : "/register"}>
                  {user ? "Buka roadmap" : "Mulai belajar"}
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <ol className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
              {ROADMAP.map((stage, index) => (
                <li key={stage.id} className="flex items-start gap-4 px-4 py-4 sm:px-5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium tabular-nums text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <h3 className="font-medium">{stage.title}</h3>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {stage.lessons.length} pelajaran
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{stage.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                  Mulai dari jurnal pertama.
                </h2>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                  Buat akun, ikuti tutorial singkat, lalu catat transaksi pertamamu.
                </p>
              </div>
              <Button asChild variant="secondary" className="h-11 shrink-0 px-5 text-sm">
                <Link to={user ? "/ringkasan" : "/register"}>
                  {user ? "Buka aplikasi" : "Buat akun"}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
