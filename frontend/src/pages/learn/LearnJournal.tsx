import { Link } from "react-router-dom"
import { ArrowUpRight, NotebookPen } from "lucide-react"
import { useLearn } from "@/context/LearnContext"
import { useApi } from "@/lib/useApi"
import { formatDate, formatMoney } from "@/lib/format"
import type { JournalEntry } from "@/lib/types"
import { ALL_LESSONS, isLessonDone, isLessonUnlocked } from "@/data/roadmap"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function LearnJournalPage() {
  const { completed, cafeName } = useLearn()
  const { data, loading, error, reload } = useApi<{ entries: JournalEntry[] }>("/api/journal-entries?scope=learn")

  const entries = data?.entries ?? []
  const warkopTitle = cafeName?.trim() || "Warkop"
  const nextItem =
    ALL_LESSONS.find(
      (item) => !isLessonDone(item.lesson, completed, cafeName) && isLessonUnlocked(item.lesson.slug, completed, cafeName),
    ) ?? ALL_LESSONS[0]

  return (
    <>
      <PageHeader
        title={`Jurnal ${warkopTitle}`}
        description="Seluruh jurnal yang berhasil kamu catat selama mengerjakan misi studi kasus."
      />

      {loading && !data ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error && !data ? (
        <>
          <InlineAlert message={error} />
          <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
            Coba lagi
          </Button>
        </>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="Belum ada jurnal warkop"
          text="Selesaikan latihan catat jurnal di dalam materi belajar untuk melihat hasilnya di sini."
          action={
            nextItem ? (
              <Button asChild className="min-h-10">
                <Link to={`/learn/${nextItem.lesson.slug}`}>Buka materi aktif</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <article key={entry.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-mono font-semibold text-foreground">{entry.number}</span>
                  <span className="text-foreground/65">{formatDate(entry.date)}</span>
                </div>
                {entry.lesson_slug ? (
                  <Link
                    to={`/learn/${entry.lesson_slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground/75 underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Buka materi
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-24 hidden sm:table-cell">Kode</TableHead>
                      <TableHead>Akun</TableHead>
                      <TableHead className="text-right">Debit</TableHead>
                      <TableHead className="text-right">Kredit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entry.lines.map((line) => {
                      const isCredit = line.credit > 0
                      return (
                        <TableRow key={line.id}>
                          <TableCell className="hidden font-mono text-xs text-foreground/65 sm:table-cell">
                            {line.account?.code ?? "-"}
                          </TableCell>
                          <TableCell className={isCredit ? "pl-7 font-medium" : "font-medium"}>
                            {line.account?.name ?? "Akun"}
                          </TableCell>
                          <TableCell className="text-right tabular-nums whitespace-nowrap">
                            {line.debit > 0 ? formatMoney(line.debit) : <span className="text-foreground/45">-</span>}
                          </TableCell>
                          <TableCell className="text-right tabular-nums whitespace-nowrap">
                            {line.credit > 0 ? formatMoney(line.credit) : <span className="text-foreground/45">-</span>}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    {entry.description ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell className="hidden sm:table-cell" />
                        <TableCell colSpan={3} className="pt-2 pb-3 text-xs italic text-foreground/70">
                          ({entry.description})
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
