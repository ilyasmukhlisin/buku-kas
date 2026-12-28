import { Link } from "react-router-dom"
import { ArrowRight, BookOpen, Coffee, NotebookPen, Scale, Wallet } from "lucide-react"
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
        <PageHeader title={`Ringkasan ${warkopTitle}`} description="Kondisi keuangan warkop dari latihan studi kasus." />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="mt-8 h-52 rounded-2xl" />
      </>
    )
  }

  if (error && !data) {
    return (
      <>
        <PageHeader title={`Ringkasan ${warkopTitle}`} />
        <InlineAlert message={error} />
        <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
          Coba lagi
        </Button>
      </>
    )
  }

  if (!data) return null

  return (
    <>
      <PageHeader
        title={`Ringkasan ${warkopTitle}`}
        description={`Pembukuan simulasi belajar per ${formatDate(data.as_of)}`}
        action={
          nextItem ? (
            <Button asChild className="min-h-10">
              <Link to={`/learn/${nextItem.lesson.slug}`}>
                {done === 0 ? "Mulai belajar" : "Lanjut materi"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : null
        }
      />

      {/* Financial snapshot cards (isolated to /learn scope) */}
      <div className="grid gap-4 sm:grid-cols-3">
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
      </div>

      {/* Learning progress strip */}
      <section className="mt-8 rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BookOpen className="size-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            Progres studi kasus
          </div>
          <span className="text-xs font-medium tabular-nums text-foreground/75">
            {done} dari {total} materi selesai ({percent}%)
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        {nextItem ? (
          <p className="mt-3 text-sm text-foreground/75">
            Materi berikutnya:{" "}
            <Link
              to={`/learn/${nextItem.lesson.slug}`}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {interpolateCafe(nextItem.lesson.title, cafeName)}
            </Link>
          </p>
        ) : null}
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
