import { useMemo, useState } from "react"
import { BookOpen, Search } from "lucide-react"
import { useLearn } from "@/context/LearnContext"
import { useApi } from "@/lib/useApi"
import { formatMoney, round2 } from "@/lib/format"
import type { Account } from "@/lib/types"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function naturalBalance(account: Account): number {
  const value =
    account.normal === "debit" ? account.total_debit - account.total_credit : account.total_credit - account.total_debit
  return round2(value)
}

export function LearnAccountsPage() {
  const { cafeName } = useLearn()
  const { data, loading, error, reload } = useApi<{ accounts: Account[] }>("/api/accounts?scope=learn")
  const [query, setQuery] = useState("")

  const accounts = data?.accounts ?? []
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return accounts
    return accounts.filter(
      (a) =>
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.type_label.toLowerCase().includes(q),
    )
  }, [accounts, query])

  const warkopTitle = cafeName?.trim() || "Warkop"

  return (
    <>
      <PageHeader
        title={`Akun ${warkopTitle}`}
        description="Daftar akun beserta saldo khusus dari simulasi pembukuan warkop."
      />

      <div className="mb-5 max-w-sm">
        <Label htmlFor="learn-account-search" className="sr-only">
          Cari kode atau nama akun
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-foreground/50" aria-hidden="true" />
          <Input
            id="learn-account-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode atau nama akun..."
            className="h-11 pl-9 text-base md:h-9 md:text-sm"
          />
        </div>
      </div>

      {loading && !data ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 rounded-xl" />
          ))}
        </div>
      ) : error && !data ? (
        <>
          <InlineAlert message={error} />
          <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
            Coba lagi
          </Button>
        </>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Akun tidak ditemukan"
          text={query ? "Coba kata kunci lain." : "Belum ada akun tersedia."}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-24">Kode</TableHead>
                <TableHead>Nama akun</TableHead>
                <TableHead className="hidden sm:table-cell">Tipe</TableHead>
                <TableHead className="text-right">Saldo simulasi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((account) => {
                const balance = naturalBalance(account)
                return (
                  <TableRow key={account.id}>
                    <TableCell className="font-mono text-xs text-foreground/75">{account.code}</TableCell>
                    <TableCell className="font-medium">
                      <span>{account.name}</span>
                      <span className="mt-0.5 block text-xs font-normal text-foreground/65 sm:hidden">
                        {account.type_label}
                      </span>
                    </TableCell>
                    <TableCell className="hidden text-sm text-foreground/70 sm:table-cell">{account.type_label}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums whitespace-nowrap">
                      {balance !== 0 ? formatMoney(balance) : <span className="text-foreground/45">-</span>}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  )
}
