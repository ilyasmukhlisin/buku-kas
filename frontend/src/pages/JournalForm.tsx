import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { CircleAlert, CircleCheck, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError } from "@/lib/api"
import { useApi } from "@/lib/useApi"
import { formatMoney, round2, toNumber, todayISO } from "@/lib/format"
import type { Account, JournalEntry } from "@/lib/types"
import { AccountSelect } from "@/components/AccountSelect"
import { PageHeader } from "@/components/PageHeader"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"

type DraftLine = {
  key: string
  account_id: string
  debit: string
  credit: string
}

function emptyDraft(): DraftLine {
  return {
    key: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    account_id: "",
    debit: "",
    credit: "",
  }
}

function JournalForm({ id }: { id?: string }) {
  const navigate = useNavigate()
  const editing = Boolean(id)

  const { data: accountsData, loading: accountsLoading, error: accountsError } = useApi<{ accounts: Account[] }>("/api/accounts")
  const { data: entryData, loading: entryLoading, error: entryError, reload: reloadEntry } = useApi<{ entry: JournalEntry }>(
    id ? `/api/journal-entries/${id}` : null
  )

  const accounts = accountsData?.accounts ?? []
  const { data: settingsData } = useApi<{ education_mode: boolean }>("/api/settings")
  const educationMode = Boolean(settingsData?.education_mode)

  const [number, setNumber] = useState<string | null>(null)
  const [date, setDate] = useState(todayISO())
  const [reference, setReference] = useState("")
  const [description, setDescription] = useState("")
  const [question, setQuestion] = useState("")
  const [lines, setLines] = useState<DraftLine[]>(() => [emptyDraft(), emptyDraft()])
  const [initialized, setInitialized] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id || !entryData?.entry || initialized) return
    const entry = entryData.entry
    setNumber(entry.number)
    setDate(entry.date)
    setReference(entry.reference ?? "")
    setDescription(entry.description ?? "")
    setQuestion(entry.question ?? "")
    setLines(
      entry.lines.map((line) => ({
        key: `line-${line.id}`,
        account_id: String(line.account_id),
        debit: line.debit > 0 ? String(line.debit) : "",
        credit: line.credit > 0 ? String(line.credit) : "",
      }))
    )
    setInitialized(true)
  }, [id, entryData, initialized])

  const debitTotal = round2(lines.reduce((sum, line) => sum + toNumber(line.debit), 0))
  const creditTotal = round2(lines.reduce((sum, line) => sum + toNumber(line.credit), 0))
  const difference = round2(debitTotal - creditTotal)
  const hasAmount = debitTotal > 0 || creditTotal > 0
  const balanced = lines.length >= 2 && debitTotal > 0 && Math.abs(difference) < 0.005

  function updateLine(key: string, patch: Partial<DraftLine>) {
    setLines((current) =>
      current.map((line) => {
        if (line.key !== key) return line
        const next = { ...line, ...patch }
        if (patch.debit !== undefined && patch.debit !== "" && toNumber(patch.debit) > 0) {
          next.credit = ""
        }
        if (patch.credit !== undefined && patch.credit !== "" && toNumber(patch.credit) > 0) {
          next.debit = ""
        }
        return next
      })
    )
  }

  function addLine() {
    setLines((current) => [...current, emptyDraft()])
  }

  function removeLine(key: string) {
    setLines((current) => (current.length <= 2 ? current : current.filter((line) => line.key !== key)))
  }

  function validate(rows: DraftLine[]): Record<string, string> {
    const errors: Record<string, string> = {}
    if (!date) errors.date = "Isi tanggal."
    if (rows.length < 2) errors.lines = "Jurnal butuh minimal dua baris."

    rows.forEach((line, index) => {
      if (!line.account_id) {
        errors[`lines.${index}.account_id`] = "Pilih akun."
      }
      const debit = toNumber(line.debit)
      const credit = toNumber(line.credit)
      if (debit < 0 || credit < 0) {
        errors[`lines.${index}.debit`] = "Nilai tidak boleh negatif."
      } else if (debit > 0 && credit > 0) {
        errors[`lines.${index}.debit`] = "Satu baris hanya boleh berisi debit atau kredit."
      } else if (debit <= 0 && credit <= 0) {
        errors[`lines.${index}.debit`] = "Isi debit atau kredit."
      }
    })

    if (Object.keys(errors).length === 0 && Math.abs(debitTotal - creditTotal) > 0.005) {
      errors.lines = "Debit dan kredit harus seimbang."
    }
    return errors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const rows = lines.filter((line) => line.account_id || line.debit || line.credit)
    const errors = validate(rows)
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError(errors.lines ?? Object.values(errors)[0] ?? "Periksa isian jurnal.")
      return
    }

    setSaving(true)
    try {
      const payload = {
        date,
        reference: reference.trim() || null,
        description: description.trim() || null,
        question: question.trim() || null,
        lines: rows.map((line) => ({
          account_id: Number(line.account_id),
          debit: round2(toNumber(line.debit)),
          credit: round2(toNumber(line.credit)),
        })),
      }

      if (editing && id) {
        await api.put<{ entry: JournalEntry }>(`/api/journal-entries/${id}`, payload)
        toast.success("Jurnal diperbarui")
      } else {
        await api.post<{ entry: JournalEntry }>("/api/journal-entries", payload)
        toast.success("Jurnal disimpan")
      }
      navigate("/app/jurnal")
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        const mapped: Record<string, string> = {}
        for (const [key, messages] of Object.entries(err.errors)) {
          if (messages[0]) mapped[key] = messages[0]
        }
        setFieldErrors(mapped)
      } else {
        setFormError("Jurnal gagal disimpan. Coba lagi.")
      }
    } finally {
      setSaving(false)
    }
  }

  if (editing && entryLoading && !entryData) {
    return (
      <>
        <PageHeader title="Ubah jurnal" />
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
          </div>
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </>
    )
  }

  if (editing && entryError && !entryData) {
    return (
      <>
        <PageHeader title="Ubah jurnal" />
        <InlineAlert message="Jurnal tidak ditemukan." />
        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/app/jurnal">Kembali</Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={reloadEntry}>
            Coba lagi
          </Button>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader title={editing ? `Ubah ${number ?? "jurnal"}` : "Jurnal baru"} />

      {formError ? <InlineAlert message={formError} className="mb-4" /> : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid gap-4 md:grid-cols-[180px_200px_1fr]">
          <div className="grid gap-1.5">
            <Label htmlFor="journal-date">Tanggal</Label>
            <Input
              id="journal-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(fieldErrors.date) || undefined}
            />
            {fieldErrors.date ? <p className="text-xs text-destructive">{fieldErrors.date}</p> : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="journal-reference">Referensi</Label>
            <Input
              id="journal-reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="INV-001"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="journal-description">Keterangan</Label>
            <Input
              id="journal-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Penjualan tunai"
            />
          </div>
        </div>

        {educationMode ? (
          <div className="grid gap-1.5">
            <Label htmlFor="journal-question">Soal</Label>
            <Textarea
              id="journal-question"
              rows={4}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              aria-invalid={Boolean(fieldErrors.question) || undefined}
            />
            {fieldErrors.question ? <p className="text-xs text-destructive">{fieldErrors.question}</p> : null}
          </div>
        ) : null}

        <div>
          {fieldErrors.lines && !formError ? <InlineAlert message={fieldErrors.lines} className="mb-3" /> : null}

          <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[46%]">Akun</TableHead>
                  <TableHead className="w-40 text-right">Debit</TableHead>
                  <TableHead className="w-40 text-right">Kredit</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Hapus baris</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line, index) => {
                  const accountError = fieldErrors[`lines.${index}.account_id`]
                  const debitError = fieldErrors[`lines.${index}.debit`]
                  const creditError = fieldErrors[`lines.${index}.credit`]

                  return (
                    <TableRow key={line.key} className="align-top">
                      <TableCell className="py-3">
                        <AccountSelect
                          accounts={accounts}
                          value={line.account_id}
                          onChange={(value) => updateLine(line.key, { account_id: value })}
                          disabled={accountsLoading}
                          invalid={Boolean(accountError)}
                        />
                        {accountError ? <p className="mt-1 text-xs text-destructive">{accountError}</p> : null}
                      </TableCell>
                      <TableCell className="py-3">
                        <Input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          placeholder="0"
                          className="text-right tabular-nums"
                          value={line.debit}
                          onChange={(event) => updateLine(line.key, { debit: event.target.value })}
                          aria-label={`Debit baris ${index + 1}`}
                          aria-invalid={Boolean(debitError) || undefined}
                        />
                        {debitError ? <p className="mt-1 text-right text-xs text-destructive">{debitError}</p> : null}
                      </TableCell>
                      <TableCell className="py-3">
                        <Input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          placeholder="0"
                          className="text-right tabular-nums"
                          value={line.credit}
                          onChange={(event) => updateLine(line.key, { credit: event.target.value })}
                          aria-label={`Kredit baris ${index + 1}`}
                          aria-invalid={Boolean(creditError) || undefined}
                        />
                        {creditError ? <p className="mt-1 text-right text-xs text-destructive">{creditError}</p> : null}
                      </TableCell>
                      <TableCell className="py-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:text-destructive"
                          aria-label={`Hapus baris ${index + 1}`}
                          title={lines.length <= 2 ? "Minimal dua baris" : "Hapus baris"}
                          disabled={lines.length <= 2}
                          onClick={() => removeLine(line.key)}
                        >
                          <Trash2 />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-medium">Total</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatMoney(debitTotal)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatMoney(creditTotal)}</TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="outline" size="sm" onClick={addLine}>
              <Plus />
              Tambah baris
            </Button>

            {balanced ? (
              <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CircleCheck className="size-4" />
                Seimbang
              </p>
            ) : hasAmount ? (
              <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                <CircleAlert className="size-4" />
                Selisih {formatMoney(Math.abs(difference))}
              </p>
            ) : null}
          </div>
        </div>

        {accountsError ? <InlineAlert message="Akun gagal dimuat. Muat ulang halaman." /> : null}

        <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link to="/app/jurnal">Kembali</Link>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Menyimpan…" : editing ? "Simpan perubahan" : "Simpan jurnal"}
          </Button>
        </div>
      </form>
    </>
  )
}

export function JournalFormRoute() {
  const { id } = useParams()
  return <JournalForm key={id ?? "new"} id={id} />
}
