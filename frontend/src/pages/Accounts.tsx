import { useState, type FormEvent } from "react"
import { BookOpen, Pencil, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { api, ApiError } from "@/lib/api"
import { useApi } from "@/lib/useApi"
import { formatMoney, round2 } from "@/lib/format"
import type { Account, AccountTypeMeta } from "@/lib/types"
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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type FieldErrors = Partial<Record<"code" | "name" | "type", string>>

function groupTypes(types: AccountTypeMeta[]) {
  const groups = new Map<string, AccountTypeMeta[]>()
  for (const type of types) {
    const key = `${type.report} · ${type.category}`
    const list = groups.get(key) ?? []
    list.push(type)
    groups.set(key, list)
  }
  return [...groups.entries()]
}

function naturalBalance(account: Account): number {
  const value = account.normal === "debit" ? account.total_debit - account.total_credit : account.total_credit - account.total_debit
  return round2(value)
}

export function AccountsPage() {
  const { data, loading, error, reload } = useApi<{ accounts: Account[] }>("/api/accounts")
  const { data: metaData } = useApi<{ account_types: AccountTypeMeta[] }>("/api/meta")

  const accounts = data?.accounts ?? []
  const typeGroups = groupTypes(metaData?.account_types ?? [])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Account | null>(null)
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [type, setType] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [deleting, setDeleting] = useState<Account | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)

  function openCreate() {
    setEditing(null)
    setCode("")
    setName("")
    setType("")
    setFieldErrors({})
    setFormError(null)
    setDialogOpen(true)
  }

  function openEdit(account: Account) {
    setEditing(account)
    setCode(account.code)
    setName(account.name)
    setType(account.type)
    setFieldErrors({})
    setFormError(null)
    setDialogOpen(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors: FieldErrors = {}
    if (!code.trim()) errors.code = "Isi kode akun."
    if (!name.trim()) errors.name = "Isi nama akun."
    if (!type) errors.type = "Pilih tipe akun."
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setFormError(null)
    try {
      const payload = { code: code.trim(), name: name.trim(), type }
      if (editing) {
        await api.put(`/api/accounts/${editing.id}`, payload)
        toast.success("Akun diperbarui")
      } else {
        await api.post("/api/accounts", payload)
        toast.success("Akun dibuat")
      }
      setDialogOpen(false)
      reload()
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        const mapped: FieldErrors = {}
        if (err.errors.code?.[0]) mapped.code = err.errors.code[0]
        if (err.errors.name?.[0]) mapped.name = err.errors.name[0]
        if (err.errors.type?.[0]) mapped.type = err.errors.type[0]
        setFieldErrors(mapped)
      } else {
        setFormError("Akun gagal disimpan. Coba lagi.")
      }
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.delete(`/api/accounts/${deleting.id}`)
      toast.success("Akun dihapus")
      setDeleting(null)
      setBanner(null)
      reload()
    } catch (err) {
      setDeleting(null)
      setBanner(err instanceof ApiError ? err.message : "Akun gagal dihapus. Coba lagi.")
    } finally {
      setDeleteBusy(false)
    }
  }

  const hasDialogFooterError = Boolean(formError)

  return (
    <>
      <PageHeader
        title="Akun"
        description={loading && !data ? undefined : `${accounts.length} akun`}
        action={
          <Button onClick={openCreate}>
            <Plus />
            Akun baru
          </Button>
        }
      />

      {banner ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <InlineAlert message={banner} className="flex-1" />
          <Button variant="ghost" size="icon-sm" aria-label="Tutup pesan" onClick={() => setBanner(null)}>
            <X />
          </Button>
        </div>
      ) : null}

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
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-8 w-full" />
          ))}
        </div>
      ) : null}

      {data && accounts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada akun"
          text="Buat akun untuk mulai mencatat transaksi."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus />
              Akun baru
            </Button>
          }
        />
      ) : null}

      {data && accounts.length > 0 ? (
        <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
          <Table className="[&_td]:py-3">
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Kode</TableHead>
                <TableHead>Nama akun</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead className="w-20">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium tabular-nums">{account.code}</TableCell>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>
                    <div>{account.type_label}</div>
                    <div className="text-xs text-muted-foreground">
                      {account.report} · {account.category}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatMoney(naturalBalance(account))}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah akun ${account.name}`}
                        title="Ubah akun"
                        onClick={() => openEdit(account)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Hapus akun ${account.name}`}
                        title="Hapus akun"
                        onClick={() => setDeleting(account)}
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

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) setDialogOpen(open)
        }}
      >
        <DialogContent>
          <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>{editing ? "Ubah akun" : "Akun baru"}</DialogTitle>
            </DialogHeader>

            {hasDialogFooterError ? <InlineAlert message={formError ?? ""} /> : null}

            <div className="grid gap-1.5">
              <Label htmlFor="account-code">Kode</Label>
              <Input
                id="account-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="110000"
                aria-invalid={Boolean(fieldErrors.code) || undefined}
              />
              {fieldErrors.code ? <p className="text-xs text-destructive">{fieldErrors.code}</p> : null}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="account-name">Nama akun</Label>
              <Input
                id="account-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={Boolean(fieldErrors.name) || undefined}
              />
              {fieldErrors.name ? <p className="text-xs text-destructive">{fieldErrors.name}</p> : null}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="account-type">Tipe</Label>
              <Select value={type || undefined} onValueChange={setType} disabled={typeGroups.length === 0}>
                <SelectTrigger
                  id="account-type"
                  className="w-full"
                  aria-invalid={Boolean(fieldErrors.type) || undefined}
                >
                  <SelectValue placeholder={typeGroups.length === 0 ? "Memuat…" : "Pilih tipe akun"} />
                </SelectTrigger>
                <SelectContent>
                  {typeGroups.map(([label, types]) => (
                    <SelectGroup key={label}>
                      <SelectLabel>{label}</SelectLabel>
                      {types.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.type ? <p className="text-xs text-destructive">{fieldErrors.type}</p> : null}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan akun"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleting(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus akun?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting ? `Akun ${deleting.code} ${deleting.name} akan dihapus.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBusy}>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void confirmDelete()} disabled={deleteBusy}>
              {deleteBusy ? "Menghapus…" : "Hapus akun"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
