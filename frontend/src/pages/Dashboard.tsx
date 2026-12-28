import { Link } from "react-router-dom"
import { NotebookPen, Plus, Scale, Wallet } from "lucide-react"
import { useApi } from "@/lib/useApi"
import { formatDate, formatMoney, formatMonth } from "@/lib/format"
import type { DashboardData } from "@/lib/types"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

function DashboardSkeleton() {
  return (
    <>
      <PageHeader title="Ringkasan" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="mt-8 space-y-3">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    </>
  )
}

export function DashboardPage() {
  const { data, loading, error, reload } = useApi<DashboardData>("/api/dashboard")

  if (loading && !data) return <DashboardSkeleton />

  if (error && !data) {
    return (
      <>
        <PageHeader title="Ringkasan" />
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
        title="Ringkasan"
        description={`Per ${formatDate(data.as_of)}`}
        action={
          <Button asChild>
            <Link to="/app/jurnal/baru">
              <Plus />
              Jurnal baru
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-0">
            <CardDescription className="flex items-center gap-1.5">
              <Wallet className="size-4" />
              Kas dan bank
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">{formatMoney(data.cash_bank)}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {data.entry_count} jurnal · {data.account_count} akun
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-0">
            <CardDescription className="flex items-center gap-1.5">
              <Scale className="size-4" />
              Laba bersih · {formatMonth(data.month_start)}
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">{formatMoney(data.net_profit_month)}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Pendapatan {formatMoney(data.income_month)} · Beban {formatMoney(data.expense_month)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-0">
            <CardDescription className="flex items-center gap-1.5">
              <NotebookPen className="size-4" />
              Total aset
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">{formatMoney(data.total_assets)}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Piutang {formatMoney(data.receivable)} · Utang {formatMoney(data.payable)}
          </CardContent>
        </Card>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Jurnal terbaru</h2>
          <Link to="/app/jurnal" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Lihat semua
          </Link>
        </div>

        {data.recent_entries.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="Belum ada jurnal"
            text="Transaksi yang kamu catat akan muncul di sini."
            action={
              <Button asChild size="sm">
                <Link to="/app/jurnal/baru">Jurnal baru</Link>
              </Button>
            }
          />
        ) : (
          <ul className="divide-y overflow-hidden rounded-xl ring-1 ring-foreground/10">
            {data.recent_entries.map((entry) => (
              <li key={entry.id}>
                <Link
                  to={`/app/jurnal/${entry.id}/ubah`}
                  className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50"
                >
                  <span className="w-20 shrink-0 text-sm whitespace-nowrap text-muted-foreground sm:w-24">
                    {formatDate(entry.date)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {entry.number}
                      {entry.description ? ` · ${entry.description}` : ""}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {entry.lines.map((line) => `${line.account_code} ${line.account_name}`).join(" · ")}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-medium tabular-nums">{formatMoney(entry.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
