import { createContext, useContext, type ReactNode } from "react"
import { useCaseStudy } from "@/lib/useCaseStudy"
import { useLessonProgress } from "@/lib/useLessonProgress"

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
      }}
    >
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
