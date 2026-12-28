import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { CheckCircle2, Eye, Lightbulb, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import type { ExerciseLine, MissionExercise, MissionHint } from "@/data/roadmap"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/format"
import type { Account } from "@/lib/types"
import { useLearn } from "@/context/LearnContext"
import { JournalTableView } from "@/components/JournalTableView"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface DraftLine {
  id: number
  code: string
  debit: string
  credit: string
}

interface MissionJournalPracticeProps {
  slug: string
  expectedDate?: string
  description: string
  exercise: MissionExercise
  hints?: MissionHint[]
  revealNote?: string
  isCompleted: boolean
  onRecorded: () => void
}

function parseAmount(value: string): number {
  const cleaned = value.replace(/[^0-9]/g, "")
  if (!cleaned) return 0
  return Number(cleaned)
}

function formatAmountInput(value: string): string {
  const digits = value.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "")
  if (!digits) return ""
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

function createEmptyLine(id: number): DraftLine {
  return { id, code: "", debit: "", credit: "" }
}

function normalizeExpectedLines(lines: ExerciseLine[]) {
  return lines
    .map((line) => ({
      code: line.code,
      debit: Math.round((line.debit ?? 0) * 100),
      credit: Math.round((line.credit ?? 0) * 100),
    }))
    .sort((a, b) => a.code.localeCompare(b.code) || a.debit - b.debit || a.credit - b.credit)
}

export function MissionJournalPractice({
  slug,
  expectedDate,
  description,
  exercise,
  hints = [],
  revealNote,
  isCompleted,
  onRecorded,
}: MissionJournalPracticeProps) {
  const { celebrate } = useLearn()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [date, setDate] = useState(expectedDate ?? "")
  const [note, setNote] = useState("")
  const [lines, setLines] = useState<DraftLine[]>([createEmptyLine(1), createEmptyLine(2)])
  const [nextId, setNextId] = useState(3)
  const [hintStep, setHintStep] = useState(1)
  const [hintOpen, setHintOpen] = useState(false)
  const [answerOpen, setAnswerOpen] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [recordedInfo, setRecordedInfo] = useState<{ number: string; already: boolean } | null>(null)

  useEffect(() => {
    setDate(expectedDate ?? "")
    setNote("")
    setLines([createEmptyLine(1), createEmptyLine(2)])
    setNextId(3)
    setHintStep(1)
    setHintOpen(false)
    setAnswerOpen(false)
    setHasChecked(false)
    setFeedback(null)
    setRecordedInfo(null)
  }, [slug, expectedDate])

  useEffect(() => {
    let cancelled = false
    setLoadingAccounts(true)
    api
      .get<{ accounts: Account[] }>("/api/accounts?scope=learn")
      .then((res) => {
        if (cancelled) return
        const list = Array.isArray(res?.accounts) ? res.accounts : []
        setAccounts([...list].sort((a, b) => a.code.localeCompare(b.code)))
      })
      .catch(() => {
        if (!cancelled) setAccounts([])
      })
      .finally(() => {
        if (!cancelled) setLoadingAccounts(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const accountOptions = useMemo(() => {
    if (accounts.length > 0) return accounts
    const seen = new Set<string>()
    return exercise.lines
      .filter((line) => {
        if (seen.has(line.code)) return false
        seen.add(line.code)
        return true
      })
      .map((line) => ({ id: 0, code: line.code, name: line.account, type: "asset_current" as const }))
  }, [accounts, exercise.lines])

  const totalDebit = useMemo(() => lines.reduce((sum, l) => sum + parseAmount(l.debit), 0), [lines])
  const totalCredit = useMemo(() => lines.reduce((sum, l) => sum + parseAmount(l.credit), 0), [lines])
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit
  const diff = Math.abs(totalDebit - totalCredit)

  function updateLine(id: number, patch: Partial<DraftLine>) {
    setFeedback(null)
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line
        const updated = { ...line }
        if (patch.code !== undefined) {
          updated.code = patch.code
        }
        if (patch.debit !== undefined) {
          const formatted = formatAmountInput(patch.debit)
          updated.debit = formatted
          if (parseAmount(formatted) > 0) {
            updated.credit = ""
          }
        }
        if (patch.credit !== undefined) {
          const formatted = formatAmountInput(patch.credit)
          updated.credit = formatted
          if (parseAmount(formatted) > 0) {
            updated.debit = ""
          }
        }
        return updated
      }),
    )
  }

  function addLine() {
    setLines((prev) => [...prev, createEmptyLine(nextId)])
    setNextId((id) => id + 1)
  }

  function removeLine(id: number) {
    setLines((prev) => (prev.length <= 2 ? prev : prev.filter((line) => line.id !== id)))
  }

  function fillAnswer() {
    setDate(expectedDate ?? date)
    const rawNote = exercise.notePlaceholder ?? description
    setNote(rawNote.replace(/^\((?:Contoh:\s*)?|\)$/gi, "").trim())
    setLines(
      exercise.lines.map((line, index) => ({
        id: index + 1,
        code: line.code,
        debit: line.debit ? formatAmountInput(String(line.debit)) : "",
        credit: line.credit ? formatAmountInput(String(line.credit)) : "",
      })),
    )
    setNextId(exercise.lines.length + 1)
    setFeedback(null)
    setAnswerOpen(false)
    toast.info("Jawaban sudah diisikan ke formulir. Silakan cek lalu catat.")
  }

  function resetForm() {
    setDate(expectedDate ?? "")
    setNote("")
    setLines([createEmptyLine(1), createEmptyLine(2)])
    setNextId(3)
    setFeedback(null)
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFeedback(null)
    setHasChecked(true)

    if (!date) {
      setFeedback("Isi tanggal transaksi terlebih dahulu.")
      return
    }

    if (expectedDate && date !== expectedDate) {
      setFeedback(`Tanggal belum sesuai. Transaksi ini terjadi pada ${expectedDate}.`)
      return
    }

    const filled = lines.filter((line) => line.code || parseAmount(line.debit) > 0 || parseAmount(line.credit) > 0)
    if (filled.length < 2) {
      setFeedback("Jurnal membutuhkan minimal 2 baris akun.")
      return
    }

    for (const line of filled) {
      if (!line.code) {
        setFeedback("Pilih akun untuk setiap baris yang terisi.")
        return
      }
      const d = parseAmount(line.debit)
      const c = parseAmount(line.credit)
      if (d <= 0 && c <= 0) {
        setFeedback("Setiap baris harus memiliki nominal debit atau kredit.")
        return
      }
    }

    if (totalDebit !== totalCredit) {
      setFeedback(`Debit dan kredit belum seimbang (selisih ${formatMoney(diff)}).`)
      return
    }

    const userNormalized = filled
      .map((line) => ({
        code: line.code,
        debit: Math.round(parseAmount(line.debit) * 100),
        credit: Math.round(parseAmount(line.credit) * 100),
      }))
      .sort((a, b) => a.code.localeCompare(b.code) || a.debit - b.debit || a.credit - b.credit)

    const expectedNormalized = normalizeExpectedLines(exercise.lines)

    if (userNormalized.length !== expectedNormalized.length) {
      setFeedback(`Jumlah baris belum pas. Transaksi ini memakai ${expectedNormalized.length} baris jurnal.`)
      return
    }

    const isExactMatch = userNormalized.every((line, index) => {
      const target = expectedNormalized[index]
      return line.code === target.code && line.debit === target.debit && line.credit === target.credit
    })

    if (!isExactMatch) {
      setFeedback("Akun atau posisi/nominal debit-kredit belum tepat. Coba klik tombol Petunjuk kalau masih bingung.")
      return
    }

    setSubmitting(true)
    try {
      const finalDescription = note.trim() || description
      const result = await api.post<{
        entry: { number: string }
        already_recorded: boolean
      }>(`/api/case/missions/${slug}/journal`, {
        date,
        description: finalDescription,
        lines: filled.map((line) => ({
          code: line.code,
          debit: parseAmount(line.debit),
          credit: parseAmount(line.credit),
        })),
      })

      setRecordedInfo({ number: result.entry.number, already: result.already_recorded })
      celebrate()
      toast.success(
        result.already_recorded
          ? "Jawaban benar! Jurnal misi ini sudah tercatat sebelumnya."
          : `Mantap! Jurnal ${result.entry.number} berhasil dicatat.`,
      )
      onRecorded()
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal mencatat jurnal. Coba lagi.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="mission-practice" className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Latihan catat jurnal</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{exercise.prompt}</p>
        </div>
        {isCompleted || recordedInfo ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" />
            {recordedInfo ? `Tercatat (${recordedInfo.number})` : "Selesai"}
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full sm:w-52">
            <Label htmlFor="mission-date" className="text-xs text-muted-foreground">
              Tanggal transaksi
            </Label>
            <Input
              id="mission-date"
              type="date"
              value={date}
              onChange={(e) => {
                setFeedback(null)
                setDate(e.target.value)
              }}
              className="mt-1 h-11 text-base md:h-9 md:text-sm"
            />
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
            <RotateCcw className="size-3.5" />
            Reset form
          </Button>
        </div>

        <div className="space-y-3">
          <div className="hidden grid-cols-[1fr_150px_150px_36px] gap-2 px-1 text-xs font-medium text-muted-foreground sm:grid">
            <span>Akun</span>
            <span className="text-right">Debit</span>
            <span className="text-right">Kredit</span>
            <span />
          </div>

          {lines.map((line, index) => (
            <div
              key={line.id}
              className="grid grid-cols-1 gap-2 rounded-xl border bg-muted/20 p-3 sm:grid-cols-[1fr_150px_150px_36px] sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
            >
              <div className="space-y-1 sm:space-y-0">
                <Label htmlFor={`account-${line.id}`} className="text-xs text-muted-foreground sm:sr-only">
                  Akun baris {index + 1}
                </Label>
                <select
                  id={`account-${line.id}`}
                  value={line.code}
                  disabled={loadingAccounts}
                  onChange={(e) => updateLine(line.id, { code: e.target.value })}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:h-9 md:text-sm"
                >
                  <option value="">Pilih akun...</option>
                  {accountOptions.map((account) => (
                    <option key={account.code} value={account.code}>
                      {account.code} - {account.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:contents">
                <div className="space-y-1 sm:space-y-0">
                  <Label htmlFor={`debit-${line.id}`} className="text-xs text-muted-foreground sm:sr-only">
                    Debit
                  </Label>
                  <Input
                    id={`debit-${line.id}`}
                    inputMode="numeric"
                    placeholder="0"
                    value={line.debit}
                    onChange={(e) => updateLine(line.id, { debit: e.target.value })}
                    className="h-11 text-right text-base tabular-nums md:h-9 md:text-sm"
                  />
                </div>
                <div className="space-y-1 sm:space-y-0">
                  <Label htmlFor={`credit-${line.id}`} className="text-xs text-muted-foreground sm:sr-only">
                    Kredit
                  </Label>
                  <Input
                    id={`credit-${line.id}`}
                    inputMode="numeric"
                    placeholder="0"
                    value={line.credit}
                    onChange={(e) => updateLine(line.id, { credit: e.target.value })}
                    className="h-11 text-right text-base tabular-nums md:h-9 md:text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end sm:justify-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeLine(line.id)}
                  disabled={lines.length <= 2}
                  aria-label="Hapus baris"
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          ))}

          {/* Optional memo / keterangan row underneath the journal accounts */}
          <div className="pt-1 sm:pr-11">
            <Label htmlFor="mission-note" className="text-xs text-muted-foreground">
              Keterangan jurnal <span className="font-normal opacity-75">(opsional)</span>
            </Label>
            <Input
              id="mission-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={exercise.notePlaceholder ?? `(Contoh: ${description})`}
              maxLength={255}
              className="mt-1 h-11 text-base italic md:h-9 md:text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3 text-sm">
          <Button type="button" variant="outline" size="sm" onClick={addLine}>
            <Plus className="size-3.5" />
            Tambah baris
          </Button>

          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <div>
              <span className="text-muted-foreground">Debit: </span>
              <span className="font-semibold">{formatMoney(totalDebit)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Kredit: </span>
              <span className="font-semibold">{formatMoney(totalCredit)}</span>
            </div>
            {totalDebit > 0 || totalCredit > 0 ? (
              <span
                className={
                  isBalanced
                    ? "rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                    : "rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400"
                }
              >
                {isBalanced ? "Seimbang" : `Selisih ${formatMoney(diff)}`}
              </span>
            ) : null}
          </div>
        </div>

        {feedback ? <InlineAlert message={feedback} /> : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {hints.length > 0 ? (
              <Button type="button" variant="outline" className="min-h-10" onClick={() => setHintOpen(true)}>
                <Lightbulb className="size-4" aria-hidden="true" />
                Petunjuk
              </Button>
            ) : null}

            {hasChecked || isCompleted ? (
              <Button type="button" variant="ghost" className="min-h-10" onClick={() => setAnswerOpen(true)}>
                <Eye className="size-4" aria-hidden="true" />
                Lihat jawaban
              </Button>
            ) : null}

            {recordedInfo ? (
              <Button variant="link" size="sm" asChild>
                <Link to="/learn/jurnal">Lihat di Jurnal Warkop</Link>
              </Button>
            ) : null}
          </div>

          <Button type="submit" className="min-h-10 w-full sm:w-auto" disabled={submitting}>
            {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Cek &amp; catat jurnal
          </Button>
        </div>
      </form>

      {/* Hint Dialog */}
      <Dialog open={hintOpen} onOpenChange={setHintOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb className="size-4 text-amber-600 dark:text-amber-400" />
              Petunjuk pengerjaan
            </DialogTitle>
            <DialogDescription>
              Lihat akun dan posisinya terlebih dahulu. Nominal sengaja disembunyikan sebagai <code>xxx</code> supaya
              kamu bisa mencoba menghitung sendiri.
            </DialogDescription>
          </DialogHeader>

          <div className="divide-y py-1">
            {hints.slice(0, hintStep).map((hint, index) => (
              <div key={index} className="space-y-3 py-4 first:pt-1 last:pb-1">
                <p className="text-sm leading-relaxed">
                  <strong className="font-semibold">Petunjuk {index + 1}:</strong> {hint.text}
                </p>
                {hint.table ? (
                  <JournalTableView
                    caption={hint.table.caption}
                    note={hint.table.note}
                    lines={hint.table.lines}
                    showTotals={false}
                  />
                ) : null}
              </div>
            ))}
          </div>

          <DialogFooter>
            {hintStep < hints.length ? (
              <Button type="button" variant="outline" onClick={() => setHintStep((s) => Math.min(s + 1, hints.length))}>
                Tampilkan petunjuk berikutnya ({hintStep}/{hints.length})
              </Button>
            ) : null}
            <Button type="button" onClick={() => setHintOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Answer Dialog */}
      <Dialog open={answerOpen} onOpenChange={setAnswerOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Jawaban yang benar</DialogTitle>
            <DialogDescription>
              Periksa posisi akun, nominal debit/kredit, dan contoh keterangannya di bawah ini.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <JournalTableView
              note={exercise.notePlaceholder ?? `(${description})`}
              lines={exercise.lines.map((line) => ({
                code: line.code,
                account: line.account,
                debit: line.debit ?? null,
                credit: line.credit ?? null,
              }))}
            />
            {revealNote ? <p className="text-sm leading-relaxed text-muted-foreground">{revealNote}</p> : null}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={fillAnswer}>
              Isi ke formulir
            </Button>
            <Button type="button" onClick={() => setAnswerOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
