import { useCallback, useMemo, useState } from "react"
import { api } from "@/lib/api"
import type { LessonProgressData } from "@/lib/types"
import { useApi } from "@/lib/useApi"

export function useLessonProgress() {
  const { data, loading, error, setData } = useApi<LessonProgressData>("/api/lessons/progress")
  const [saving, setSaving] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const completed = useMemo(() => new Set(data?.completed ?? []), [data])

  const toggle = useCallback(
    async (slug: string, next: boolean) => {
      setSaving(slug)
      setSaveError(null)

      const previous = data?.completed ?? []
      const optimistic = next
        ? Array.from(new Set([...previous, slug]))
        : previous.filter((item) => item !== slug)
      setData({ completed: optimistic })

      try {
        await api.put(`/api/lessons/${slug}`, { completed: next })
      } catch (err) {
        setData({ completed: previous })
        setSaveError(err instanceof Error ? err.message : "Gagal menyimpan progres.")
      } finally {
        setSaving(null)
      }
    },
    [data, setData]
  )

  const markLocalCompleted = useCallback(
    (slug: string) => {
      const previous = data?.completed ?? []
      if (!previous.includes(slug)) {
        setData({ completed: [...previous, slug] })
      }
    },
    [data, setData],
  )

  return { completed, loading, error, saving, saveError, toggle, markLocalCompleted }
}
