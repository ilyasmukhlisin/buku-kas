import { Link } from "react-router-dom"
import { Check, ChevronRight } from "lucide-react"
import { ALL_LESSONS, ROADMAP } from "@/data/roadmap"
import { useLessonProgress } from "@/lib/useLessonProgress"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"

export function RoadmapPage() {
  const { completed, loading, error } = useLessonProgress()
  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => completed.has(item.lesson.slug)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <>
      <PageHeader title="Belajar" description="Roadmap akuntansi untuk pemula." />

      {loading ? (
        <Skeleton className="mb-8 h-10 w-64" />
      ) : error ? null : (
        <div className="mb-8 max-w-sm">
          <div className="flex items-center justify-between text-sm">
            <span>
              {done} dari {total} pelajaran selesai
            </span>
            <span className="tabular-nums text-muted-foreground">{percent}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <div className="space-y-10">
        {ROADMAP.map((stage, stageIndex) => {
          const stageDone = stage.lessons.filter((lesson) => completed.has(lesson.slug)).length

          return (
            <section key={stage.id}>
              <div className="mb-3 flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                  {String(stageIndex + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-1 items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">{stage.title}</h2>
                    <p className="text-sm text-muted-foreground">{stage.description}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">
                    {stageDone}/{stage.lessons.length}
                  </span>
                </div>
              </div>

              <ul className="divide-y overflow-hidden rounded-xl ring-1 ring-foreground/10 sm:ml-11">
                {stage.lessons.map((lesson) => {
                  const isDone = completed.has(lesson.slug)

                  return (
                    <li key={lesson.slug}>
                      <Link
                        to={`/belajar/${lesson.slug}`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                      >
                        <span
                          aria-hidden="true"
                          className={
                            isDone
                              ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                              : "flex size-5 shrink-0 items-center justify-center rounded-full border border-muted-foreground/30"
                          }
                        >
                          {isDone ? <Check className="size-3" /> : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">
                            {lesson.title}
                            {isDone ? <span className="sr-only"> (selesai)</span> : null}
                          </span>
                          <span className="block text-sm text-muted-foreground">{lesson.summary}</span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}
