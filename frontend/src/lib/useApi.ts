import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react"
import { api } from "@/lib/api"

type UseApiResult<T> = {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
  setData: Dispatch<SetStateAction<T | null>>
}

export function useApi<T>(path: string | null): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState<boolean>(Boolean(path))
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    if (!path) {
      setLoading(false)
      return
    }

    if (lastPath.current !== path) {
      lastPath.current = path
      setData(null)
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    api
      .get<T>(path)
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Gagal memuat data.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [path, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { data, loading, error, reload, setData }
}
