import { createContext, useCallback, useContext, useState, type ReactNode } from "react"
import { useCaseStudy } from "@/lib/useCaseStudy"
import { useLessonProgress } from "@/lib/useLessonProgress"
import { ConfettiBurst } from "@/components/ConfettiBurst"

interface LearnContextValue {
  completed: Set<string>
  progressLoading: boolean
  progressError: string | null
  savingSlug: string | null
  saveError: string | null
  toggleLesson: (slug: string, next: boolean) => Promise<void>
  markLocalCompleted: (slug: string) => void
  cafeName: string | null
  cafeLoading: boolean
  cafeSaving: boolean
  startCase: (name: string) => Promise<{ cafe_name: string | null; started_at: string | null }>
  celebrate: () => void
}

const LearnContext = createContext<LearnContextValue | null>(null)

export function LearnProvider({ children }: { children: ReactNode }) {
  const {
    completed,
    loading: progressLoading,
    error: progressError,
    saving: savingSlug,
    saveError,
    toggle: toggleLesson,
    markLocalCompleted,
  } = useLessonProgress()
  const { cafeName, loading: cafeLoading, saving: cafeSaving, startCase } = useCaseStudy()
  const [confettiTrigger, setConfettiTrigger] = useState(0)

  const celebrate = useCallback(() => {
    setConfettiTrigger((count) => count + 1)
  }, [])

  return (
    <LearnContext.Provider
      value={{
        completed,
        progressLoading,
        progressError,
        savingSlug,
        saveError,
        toggleLesson,
        markLocalCompleted,
        cafeName,
        cafeLoading,
        cafeSaving,
        startCase,
        celebrate,
      }}
    >
      <ConfettiBurst trigger={confettiTrigger} />
      {children}
    </LearnContext.Provider>
  )
}

export function useLearn() {
  const ctx = useContext(LearnContext)
  if (!ctx) {
    throw new Error("useLearn must be used within LearnProvider")
  }
  return ctx
}
