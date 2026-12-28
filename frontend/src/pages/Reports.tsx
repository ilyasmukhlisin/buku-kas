import { useEffect, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { CircleAlert, CircleCheck } from "lucide-react"
import { useApi } from "@/lib/useApi"
import { formatMoney, startOfYearISO, todayISO } from "@/lib/format"
import type {
  Account,
  BalanceSheetReport,
  GeneralLedgerReport,
  ProfitLossReport,
  ReportSection,
  TrialBalanceReport,
} from "@/lib/types"
import { AccountSelect } from "@/components/AccountSelect"
import { PageHeader } from "@/components/PageHeader"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function qs(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value)
  }
  const text = search.toString()
  return text ? `?${text}` : ""
}

function DateField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Input id={id} type="date" value={value} onChange={(event) => onChange(event.target.value)} className="w-[160px]" />
    </div>
  )
}

function ReportSkeleton() {
  return (
    <div className="space-y-3 rounded-xl p-4 ring-1 ring-foreground/10 sm:p-6">
      {[0, 1, 2, 3, 4, 5, 6].map((item) => (
        <Skeleton key={item} className="h-6 w-full" />
      ))}
    </div>
  )
}

function ReportError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <>
      <InlineAlert message={message} />
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        Coba lagi
      </Button>
    </>
  )
}

function BalancedBadge({ balanced, difference }: { balanced: boolean; difference: number }) {
  if (balanced) {
    return (
      <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
        <CircleCheck className="size-4" />
        Seimbang
      </p>
    )
  }
  return (
    <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
      <CircleAlert className="size-4" />
      Selisih {formatMoney(Math.abs(difference))}
    </p>
  )
}

function SectionBlock({
  title,
  section,
  totalLabel,
  children,
}: {
  title: string
  section: ReportSection
  totalLabel: string
  children?: ReactNode
}) {
  return (
    <section>
      <h3 className="border-b pb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</h3>
      {section.groups.length === 0 ? <p className="py-2 text-sm text-muted-foreground">Belum ada saldo.</p> : null}
      {section.groups.map((group) => (
        <div key={group.label} className="pt-3">
          {section.groups.length > 1 ? (
            <p className="mb-1 text-xs font-medium text-muted-foreground">{group.label}</p>
          ) : null}
          {group.rows.map((row) => (
            <div key={row.account_id} className="flex items-baseline justify-between gap-4 py-1 text-sm">
              <span className="min-w-0">
                <span className="mr-2 inline-block w-14 text-muted-foreground tabular-nums">{row.code}</span>
                {row.name}
              </span>
              <span className="shrink-0 tabular-nums">{formatMoney(row.amount)}</span>
            </div>
          ))}
          {group.rows.length > 1 ? (
            <div className="flex items-baseline justify-between gap-4 border-t py-1 text-sm text-muted-foreground">
              <span>Subtotal {group.label}</span>
              <span className="tabular-nums">{formatMoney(group.total)}</span>
            </div>
          ) : null}
        </div>
      ))}
      {children}
      <div className="mt-3 flex items-baseline justify-between gap-4 border-t pt-2 text-sm font-semibold">
        <span>{totalLabel}</span>
        <span className="tabular-nums">{formatMoney(section.total)}</span>
      </div>
    </section>
  )
}

function BalanceSheetTab({ scope }: { scope: "app" | "learn" }) {
  const [asOf, setAsOf] = useState(scope === "learn" ? "2027-12-31" : todayISO())
  const { data, loading, error, reload } = useApi<BalanceSheetReport>(
    `/api/reports/balance-sheet${qs({ as_of: asOf, scope })}`,
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <DateField id="bs-date" label="Per tanggal" value={asOf} onChange={setAsOf} />
      </div>

      {loading && !data ? <ReportSkeleton /> : null}
      {error && !data ? <ReportError message={error} onRetry={reload} /> : null}

      {data ? (
        <div className="rounded-xl p-4 ring-1 ring-foreground/10 sm:p-6">
          <div className="grid gap-8 md:grid-cols-2">
            <SectionBlock title="Aset" section={data.assets} totalLabel="Total aset" />
            <div className="space-y-8">
              <SectionBlock title="Liabilitas" section={data.liabilities} totalLabel="Total liabilitas" />
              <SectionBlock title="Ekuitas" section={data.equity} totalLabel="Total ekuitas">
                <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
                  <span>{data.equity.earnings.label}</span>
                  <span className="shrink-0 tabular-nums">{formatMoney(data.equity.earnings.amount)}</span>
                </div>
              </SectionBlock>
            </div>
          </div>

          <div className="mt-8 grid gap-3 border-t pt-4 sm:grid-cols-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted-foreground">Total aset</span>
              <span className="text-lg font-semibold tabular-nums">{formatMoney(data.total_assets)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-muted-foreground">Total liabilitas dan ekuitas</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatMoney(data.total_liabilities_and_equity)}
              </span>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <BalancedBadge balanced={data.balanced} difference={data.difference} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

function ProfitLossTab({ scope }: { scope: "app" | "learn" }) {
  const [from, setFrom] = useState(scope === "learn" ? "2027-01-01" : startOfYearISO())
  const [to, setTo] = useState(scope === "learn" ? "2027-12-31" : todayISO())
  const { data, loading, error, reload } = useApi<ProfitLossReport>(
    `/api/reports/profit-loss${qs({ from, to, scope })}`,
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <DateField id="pl-from" label="Dari" value={from} onChange={setFrom} />
        <DateField id="pl-to" label="Sampai" value={to} onChange={setTo} />
      </div>

      {loading && !data ? <ReportSkeleton /> : null}
      {error && !data ? <ReportError message={error} onRetry={reload} /> : null}

      {data ? (
        <div className="rounded-xl p-4 ring-1 ring-foreground/10 sm:p-6">
          <div className="grid gap-8 md:grid-cols-2">
            <SectionBlock title="Pendapatan" section={data.income} totalLabel="Total pendapatan" />
            <SectionBlock title="Beban" section={data.expenses} totalLabel="Total beban" />
          </div>

          <div className="mt-8 flex items-baseline justify-between gap-4 border-t pt-4">
            <span className="text-base font-medium">{data.net_profit >= 0 ? "Laba bersih" : "Rugi bersih"}</span>
            <span className="text-2xl font-semibold tabular-nums">{formatMoney(data.net_profit)}</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function TrialBalanceTab({ scope }: { scope: "app" | "learn" }) {
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const { data, loading, error, reload } = useApi<TrialBalanceReport>(
    `/api/reports/trial-balance${qs({ from, to, scope })}`,
  )

  const balanced = data ? Math.abs(data.total_debit_balance - data.total_credit_balance) < 0.01 : true

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <DateField id="tb-from" label="Dari" value={from} onChange={setFrom} />
        <DateField id="tb-to" label="Sampai" value={to} onChange={setTo} />
      </div>

      {loading && !data ? <ReportSkeleton /> : null}
      {error && !data ? <ReportError message={error} onRetry={reload} /> : null}

      {data ? (
        <div className="space-y-3">
          {data.rows.length === 0 ? (
            <div className="rounded-xl p-10 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
              Belum ada transaksi pada rentang ini.
            </div>
          ) : (
            <>
              <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
                <Table className="[&_td]:py-3">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Kode</TableHead>
                      <TableHead>Akun</TableHead>
                      <TableHead className="text-right">Debit</TableHead>
                      <TableHead className="text-right">Kredit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.rows.map((row) => (
                      <TableRow key={row.account_id}>
                        <TableCell className="tabular-nums">{row.code}</TableCell>
                        <TableCell>
                          <div className="font-medium">{row.name}</div>
                          <div className="text-xs text-muted-foreground">{row.type_label}</div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.debit_balance > 0 ? formatMoney(row.debit_balance) : "—"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.credit_balance > 0 ? formatMoney(row.credit_balance) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={2} className="font-semibold">
                        Total
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatMoney(data.total_debit_balance)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatMoney(data.total_credit_balance)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
              <div className="flex justify-end">
                <BalancedBadge
                  balanced={balanced}
                  difference={data.total_debit_balance - data.total_credit_balance}
                />
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}

function LedgerTab({ scope }: { scope: "app" | "learn" }) {
  const { data: accountsData, loading: accountsLoading } = useApi<{ accounts: Account[] }>(`/api/accounts?scope=${scope}`)
  const accounts = accountsData?.accounts ?? []
  const [accountId, setAccountId] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")

  useEffect(() => {
    if (!accountId && accounts.length > 0) {
      setAccountId(String(accounts[0].id))
    }
  }, [accounts, accountId])

  const path = accountId
    ? `/api/reports/general-ledger${qs({ account_id: accountId, from, to, scope })}`
    : null
  const { data, loading, error, reload } = useApi<GeneralLedgerReport>(path)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="ledger-account" className="text-xs text-muted-foreground">
            Akun
          </Label>
          <AccountSelect
            id="ledger-account"
            accounts={accounts}
            value={accountId}
            onChange={setAccountId}
            disabled={accountsLoading}
            className="w-[260px]"
          />
        </div>
        <DateField id="ledger-from" label="Dari" value={from} onChange={setFrom} />
        <DateField id="ledger-to" label="Sampai" value={to} onChange={setTo} />
      </div>

      {(loading || accountsLoading) && !data ? <ReportSkeleton /> : null}
      {error && !data ? <ReportError message={error} onRetry={reload} /> : null}

      {data ? (
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Table className="[&_td]:py-3">
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Tanggal</TableHead>
                <TableHead className="w-32">Jurnal</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead className="text-right">Debit</TableHead>
                <TableHead className="text-right">Kredit</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.opening_balance !== 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    Saldo awal
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatMoney(data.opening_balance)}
                  </TableCell>
                </TableRow>
              ) : null}
              {data.rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    Belum ada transaksi untuk akun ini.
                  </TableCell>
                </TableRow>
              ) : (
                data.rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{row.date}</TableCell>
                    <TableCell>
                      {scope === "learn" ? (
                        <span className="font-medium">{row.number}</span>
                      ) : (
                        <Link
                          to={`/app/jurnal/${row.entry_id}/ubah`}
                          className="font-medium underline-offset-4 hover:underline"
                        >
                          {row.number}
                        </Link>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-normal">{row.description || row.reference || "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.debit > 0 ? formatMoney(row.debit) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.credit > 0 ? formatMoney(row.credit) : "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatMoney(row.balance)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={5} className="font-semibold">
                  Saldo akhir
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatMoney(data.closing_balance)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      ) : null}
    </div>
  )
}

export function ReportsPage({
  scope = "app",
  title = "Laporan",
  description,
}: {
  scope?: "app" | "learn"
  title?: string
  description?: string
}) {
  const [tab, setTab] = useState("neraca")

  return (
    <>
      <PageHeader title={title} description={description} />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6 grid h-auto w-full grid-cols-2 sm:w-fit sm:grid-cols-4">
          <TabsTrigger value="neraca" className="h-8">
            Neraca
          </TabsTrigger>
          <TabsTrigger value="laba-rugi" className="h-8">
            Laba rugi
          </TabsTrigger>
          <TabsTrigger value="neraca-saldo" className="h-8">
            Neraca saldo
          </TabsTrigger>
          <TabsTrigger value="buku-besar" className="h-8">
            Buku besar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="neraca">
          <BalanceSheetTab scope={scope} />
        </TabsContent>
        <TabsContent value="laba-rugi">
          <ProfitLossTab scope={scope} />
        </TabsContent>
        <TabsContent value="neraca-saldo">
          <TrialBalanceTab scope={scope} />
        </TabsContent>
        <TabsContent value="buku-besar">
          <LedgerTab scope={scope} />
        </TabsContent>
      </Tabs>
    </>
  )
}
