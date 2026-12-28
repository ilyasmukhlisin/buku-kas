import { useCallback, useEffect, useState } from "react"
import { api } from "@/lib/api"

export interface CaseStudyState {
  cafe_name: string | null
  started_at: string | null
}

export function useCaseStudy() {
  const [data, setData] = useState<CaseStudyState>({ cafe_name: null, started_at: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get<CaseStudyState>("/api/case")
      setData(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data studi kasus.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const startCase = useCallback(async (cafeName: string) => {
    setSaving(true)
    setError(null)
    try {
      const response = await api.post<CaseStudyState>("/api/case/start", { cafe_name: cafeName })
      setData(response)
      return response
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal menyimpan nama kafe."
      setError(message)
      throw err
    } finally {
      setSaving(false)
    }
  }, [])

  return {
    cafeName: data.cafe_name,
    startedAt: data.started_at,
    loading,
    error,
    saving,
    refresh,
    startCase,
  }
}
