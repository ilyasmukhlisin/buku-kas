import { useState } from "react"
import { BookOpen, ChartColumn, GraduationCap, NotebookPen, Scale } from "lucide-react"
import { api } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

const STEPS = [
  {
    icon: BookOpen,
    title: "Kenali akun",
    text: "Mim Akunting sudah menyiapkan 18 akun standar untukmu. Tambah atau ubah akun kapan saja lewat menu Akun.",
  },
  {
    icon: NotebookPen,
    title: "Catat jurnal",
    text: "Buka menu Jurnal, lalu pilih Jurnal baru. Isi tanggal, pilih akun, lalu masukkan nilai debit dan kredit.",
  },
  {
    icon: Scale,
    title: "Pastikan seimbang",
    text: "Total debit harus sama dengan total kredit. Tombol simpan aktif setelah keduanya seimbang.",
  },
  {
    icon: ChartColumn,
    title: "Baca laporan",
    text: "Neraca, laba rugi, neraca saldo, dan buku besar terbentuk otomatis dari jurnal yang kamu catat.",
  },
  {
    icon: GraduationCap,
    title: "Belajar bertahap",
    text: "Menu Belajar berisi roadmap 14 pelajaran untuk pemula. Aktifkan mode edukasi di Pengaturan kalau ingin menambahkan soal latihan di setiap jurnal.",
  },
]

export function OnboardingTutorial() {
  const { user, updateUser } = useAuth()
  const [stepIndex, setStepIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  const open = !user.onboarding_completed
  const step = STEPS[stepIndex]
  const isLast = stepIndex === STEPS.length - 1

  async function complete() {
    if (saving) return

    setSaving(true)
    setError(null)
    try {
      await api.put("/api/settings", { onboarding_completed: true })
      updateUser({ onboarding_completed: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tutorial gagal ditutup. Coba lagi.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) void complete()
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={!saving}>
        <div className="flex items-center justify-between gap-3 pr-6">
          <p className="text-xs font-medium text-muted-foreground">Tutorial</p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {stepIndex + 1} dari {STEPS.length}
          </p>
        </div>

        <div className="flex gap-1" aria-hidden="true">
          {STEPS.map((item, index) => (
            <span
              key={item.title}
              className={index <= stepIndex ? "h-1 flex-1 rounded-full bg-primary" : "h-1 flex-1 rounded-full bg-muted"}
            />
          ))}
        </div>

        <div className="pt-1">
          <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
            <step.icon className="size-5" />
          </span>
          <DialogTitle className="mt-4 text-lg font-semibold tracking-tight">{step.title}</DialogTitle>
          <DialogDescription className="mt-2 leading-relaxed">{step.text}</DialogDescription>
        </div>

        {error ? <InlineAlert message={error} /> : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2.5 text-muted-foreground"
            onClick={() => void complete()}
            disabled={saving}
          >
            Lewati tutorial
          </Button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 ? (
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3"
                onClick={() => setStepIndex((index) => index - 1)}
                disabled={saving}
              >
                Kembali
              </Button>
            ) : null}

            {isLast ? (
              <Button size="sm" className="h-9 px-3" onClick={() => void complete()} disabled={saving}>
                {saving ? "Menyimpan…" : "Selesai"}
              </Button>
            ) : (
              <Button
                size="sm"
                className="h-9 px-3"
                onClick={() => setStepIndex((index) => index + 1)}
                disabled={saving}
              >
                Lanjut
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
