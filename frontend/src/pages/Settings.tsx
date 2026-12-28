import { useState } from "react"
import { toast } from "sonner"
import { api, ApiError } from "@/lib/api"
import { useApi } from "@/lib/useApi"
import { PageHeader } from "@/components/PageHeader"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"

type Settings = {
  education_mode: boolean
}

export function SettingsPage() {
  const { data, loading, error, reload, setData } = useApi<Settings>("/api/settings")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function toggleEducation(checked: boolean) {
    if (saving) return
    const previous = data?.education_mode ?? false
    setSaveError(null)
    setData({ education_mode: checked })
    setSaving(true)
    try {
      const result = await api.put<Settings>("/api/settings", { education_mode: checked })
      setData(result)
      toast.success(checked ? "Mode edukasi aktif" : "Mode edukasi nonaktif")
    } catch (err) {
      setData({ education_mode: previous })
      setSaveError(err instanceof ApiError ? err.message : "Pengaturan gagal disimpan. Coba lagi.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Pengaturan" />

      {saveError ? <InlineAlert message={saveError} className="mb-4" /> : null}

      {error && !data ? (
        <>
          <InlineAlert message={error} />
          <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
            Coba lagi
          </Button>
        </>
      ) : null}

      {loading && !data ? <Skeleton className="h-20 rounded-xl" /> : null}

      {data ? (
        <div className="flex items-start justify-between gap-4 rounded-xl p-4 ring-1 ring-foreground/10 sm:p-5">
          <div className="grid gap-1">
            <Label htmlFor="education-mode" className="text-sm font-medium">
              Mode edukasi
            </Label>
            <p id="education-mode-desc" className="text-sm text-muted-foreground">
              Tampilkan kolom Soal saat membuat atau mengubah jurnal.
            </p>
          </div>
          <Switch
            id="education-mode"
            checked={data.education_mode}
            onCheckedChange={(checked) => void toggleEducation(checked)}
            disabled={saving}
            aria-describedby="education-mode-desc"
          />
        </div>
      ) : null}
    </>
  )
}
