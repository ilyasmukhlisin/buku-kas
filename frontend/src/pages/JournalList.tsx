import { useState } from "react"
import { Link } from "react-router-dom"
import { NotebookPen, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError } from "@/lib/api"
import { useApi } from "@/lib/useApi"
import { formatDate, formatMoney } from "@/lib/format"
import type { JournalEntry } from "@/lib/types"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { InlineAlert } from "@/components/InlineAlert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function lineSummary(entry: JournalEntry): string {
  return entry.lines
    .map((line) => {
      const account = line.account ? `${line.account.code} ${line.account.name}` : "Akun"
      return `${account} (${line.debit > 0 ? "D" : "K"})`
    })
    .join(" · ")
}

export function JournalListPage() {
  const { data, loading, error, reload, setData } = useApi<{ entries: JournalEntry[] }>("/api/journal-entries")
  const [deleting, setDeleting] = useState<JournalEntry | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)

  const entries = data?.entries ?? []

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.delete(`/api/journal-entries/${deleting.id}`)
      const removedId = deleting.id
      setData((previous) =>
        previous ? { entries: previous.entries.filter((entry) => entry.id !== removedId) } : previous
      )
      setDeleting(null)
      setBanner(null)
      toast.success("Jurnal dihapus")
    } catch (err) {
      setDeleting(null)
      setBanner(err instanceof ApiError ? err.message : "Jurnal gagal dihapus. Coba lagi.")
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Jurnal"
        description={loading && !data ? undefined : `${entries.length} jurnal`}
        action={
          <Button asChild>
            <Link to="/app/jurnal/baru">
              <Plus />
              Jurnal baru
            </Link>
          </Button>
        }
      />

      {banner ? <InlineAlert message={banner} className="mb-4" /> : null}

      {error && !data ? (
        <>
          <InlineAlert message={error} />
          <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
            Coba lagi
          </Button>
        </>
      ) : null}

      {loading && !data ? (
        <div className="space-y-3 rounded-xl p-4 ring-1 ring-foreground/10">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-10 w-full" />
          ))}
        </div>
      ) : null}

      {data && entries.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="Belum ada jurnal"
          text="Catat transaksi pertamamu dengan debit dan kredit."
          action={
            <Button asChild size="sm">
              <Link to="/app/jurnal/baru">
                <Plus />
                Jurnal baru
              </Link>
            </Button>
          }
        />
      ) : null}

      {data && entries.length > 0 ? (
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Table className="[&_td]:py-3">
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Tanggal</TableHead>
                <TableHead>Jurnal</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-20">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="align-top whitespace-nowrap text-muted-foreground">
                    {formatDate(entry.date)}
                  </TableCell>
                  <TableCell className="align-top whitespace-normal">
                    <Link
                      to={`/app/jurnal/${entry.id}/ubah`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {entry.number}
                    </Link>
                    {entry.reference ? (
                      <span className="ml-2 text-xs text-muted-foreground">{entry.reference}</span>
                    ) : null}
                    {entry.description ? <div className="text-sm">{entry.description}</div> : null}
                    <div className="mt-0.5 text-xs text-muted-foreground" title={lineSummary(entry)}>
                      {lineSummary(entry)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right align-top font-medium tabular-nums whitespace-nowrap">
                    {formatMoney(entry.total_debit)}
                  </TableCell>
                  <TableCell className="align-top">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah jurnal ${entry.number}`}
                        title="Ubah jurnal"
                        asChild
                      >
                        <Link to={`/app/jurnal/${entry.id}/ubah`}>
                          <Pencil />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Hapus jurnal ${entry.number}`}
                        title="Hapus jurnal"
                        onClick={() => setDeleting(entry)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleting(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus jurnal?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `Jurnal ${deleting.number} beserta semua barisnya akan dihapus. Saldo laporan ikut berubah.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBusy}>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void confirmDelete()} disabled={deleteBusy}>
              {deleteBusy ? "Menghapus…" : "Hapus jurnal"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
