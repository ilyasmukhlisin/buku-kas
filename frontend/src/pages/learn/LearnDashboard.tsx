import { Link } from "react-router-dom"
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronRight,
  Coffee,
  NotebookPen,
  Scale,
  Wallet,
  WalletCards,
} from "lucide-react"
import { ALL_LESSONS, interpolateCafe, isLessonDone, isLessonUnlocked } from "@/data/roadmap"
import { useLearn } from "@/context/LearnContext"
import { useApi } from "@/lib/useApi"
import { formatDate, formatMoney, formatMonth } from "@/lib/format"
import type { DashboardData } from "@/lib/types"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function LearnDashboardPage() {
  const { completed, cafeName } = useLearn()
  const { data, loading, error, reload } = useApi<DashboardData>("/api/dashboard?scope=learn")

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => isLessonDone(item.lesson, completed, cafeName)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const nextItem =
    ALL_LESSONS.find(
      (item) => !isLessonDone(item.lesson, completed, cafeName) && isLessonUnlocked(item.lesson.slug, completed, cafeName),
    ) ?? ALL_LESSONS[0]

  const warkopTitle = cafeName?.trim() || "Warkopmu"

  if (loading && !data) {
    return (
      <>
        <PageHeader title="Dashboard Belajar" description="Memuat progres dan pembukuan simulasi warkop..." />
        <Skeleton className="h-36 rounded-2xl" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
      </>
    )
  }

  if (error && !data) {
    return (
      <>
        <PageHeader title="Dashboard Belajar" />
        <InlineAlert message={error} />
        <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
          Coba lagi
        </Button>
      </>
    )
  }

  if (!data) return null

  const quickMenus = [
    {
      to: "/learn/roadmap",
      title: "Roadmap & Materi",
      subtitle: `${done} dari ${total} materi selesai`,
      icon: BookOpen,
      accent: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
    },
    {
      to: "/learn/akun",
      title: "Akun Warkop",
      subtitle: `${data.account_count} akun terdaftar`,
      icon: WalletCards,
      accent: "bg-amber-500/12 text-amber-700 dark:text-amber-400",
    },
    {
      to: "/learn/jurnal",
      title: "Jurnal Warkop",
      subtitle: `${data.entry_count} transaksi tercatat`,
      icon: NotebookPen,
      accent: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
    },
    {
      to: "/learn/laporan",
      title: "Laporan Warkop",
      subtitle: "Neraca, Laba Rugi, Buku Besar",
      icon: BarChart3,
      accent: "bg-violet-500/12 text-violet-700 dark:text-violet-400",
    },
  ]

  return (
    <>
      <PageHeader
        title={`Dashboard Belajar · ${warkopTitle}`}
        description={`Simulasi pembukuan warkop terpisah dari pembukuan utama (/app), per ${formatDate(data.as_of)}.`}
        action={
          nextItem ? (
            <Button asChild className="min-h-11">
              <Link to={`/learn/${nextItem.lesson.slug}`}>
                {done === 0 ? "Mulai belajar" : "Lanjutkan materi"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : null
        }
      />

      {/* Case study progress banner */}
      <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                <Coffee className="size-3.5" aria-hidden="true" />
                {cafeName ? cafeName : "Studi kasus warkop"}
              </span>
              <span className="text-xs font-medium tabular-nums text-foreground/75">
                {done}/{total} materi ({percent}%)
              </span>
            </div>

            <div className="h-2 max-w-lg overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                style={{ width: `${percent}%` }}
              />
            </div>

            {nextItem ? (
              <p className="text-sm text-foreground/75">
                {done === 0 ? "Mulai dari: " : done === total ? "Semua selesai! Ulangi dari: " : "Materi berikutnya: "}
                <Link
                  to={`/learn/${nextItem.lesson.slug}`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {interpolateCafe(nextItem.lesson.title, cafeName)}
                </Link>
              </p>
            ) : null}
          </div>

          <Button variant="outline" asChild className="min-h-10 shrink-0">
            <Link to="/learn/roadmap">Lihat seluruh roadmap</Link>
          </Button>
        </div>
      </section>

      {/* Navigation cards grid */}
      <section aria-label="Menu studio belajar" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickMenus.map((menu) => {
          const Icon = menu.icon
          return (
            <Link
              key={menu.to}
              to={menu.to}
              className="group flex items-start justify-between gap-3 rounded-2xl border bg-card p-4 transition-all hover:border-foreground/20 hover:bg-muted/30 active:scale-[0.99]"
            >
              <div className="min-w-0 space-y-2">
                <div className={`inline-flex size-9 items-center justify-center rounded-xl ${menu.accent}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold tracking-tight group-hover:underline">{menu.title}</h2>
                  <p className="mt-0.5 text-xs text-foreground/70">{menu.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="mt-1 size-4 shrink-0 text-foreground/45 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          )
        })}
      </section>

      {/* Financial snapshot cards (isolated to /learn scope) */}
      <section aria-label="Ringkasan keuangan warkop" className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground/70">
            <Wallet className="size-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            Kas &amp; bank warkop
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatMoney(data.cash_bank)}</p>
          <p className="mt-1 text-xs text-foreground/65">
            {data.entry_count} jurnal simulasi · {data.account_count} akun
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground/70">
            <Scale className="size-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            Laba bersih · {formatMonth(data.month_start)}
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatMoney(data.net_profit_month)}</p>
          <p className="mt-1 text-xs text-foreground/65">
            Pendapatan {formatMoney(data.income_month)} · Beban {formatMoney(data.expense_month)}
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground/70">
            <Coffee className="size-4 text-foreground/70" aria-hidden="true" />
            Total aset warkop
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{formatMoney(data.total_assets)}</p>
          <p className="mt-1 text-xs text-foreground/65">
            Piutang {formatMoney(data.receivable)} · Utang {formatMoney(data.payable)}
          </p>
        </div>
      </section>

      {/* Recent warkop journal entries */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight">Jurnal warkop terbaru</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/learn/jurnal">Lihat semua</Link>
          </Button>
        </div>

        {data.recent_entries.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="Belum ada jurnal warkop"
            text="Jurnal yang kamu catat saat mengerjakan latihan materi akan muncul di sini."
            action={
              nextItem ? (
                <Button asChild className="min-h-10">
                  <Link to={`/learn/${nextItem.lesson.slug}`}>Buka materi aktif</Link>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="divide-y overflow-hidden rounded-2xl border bg-card">
            {data.recent_entries.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-foreground/65">
                    <span className="font-mono font-medium text-foreground">{entry.number}</span>
                    <span>{formatDate(entry.date)}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-medium">{entry.description || "Transaksi warkop"}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(entry.total)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
