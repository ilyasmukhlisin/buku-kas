import { Link } from "react-router-dom"
import { ArrowRight, Check, ChevronRight, Coffee } from "lucide-react"
import { ALL_LESSONS, ROADMAP } from "@/data/roadmap"
import { useCaseStudy } from "@/lib/useCaseStudy"
import { useLessonProgress } from "@/lib/useLessonProgress"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function RoadmapPage() {
  const { completed, loading, error } = useLessonProgress()
  const { cafeName } = useCaseStudy()

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => completed.has(item.lesson.slug)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const nextItem = ALL_LESSONS.find((item) => !completed.has(item.lesson.slug)) ?? ALL_LESSONS[0]

  return (
    <>
      <PageHeader
        title="Belajar"
        description="Ikuti studi kasus membuka kafe dari modal awal sampai laporan keuangan seimbang."
      />

      {loading ? (
        <Skeleton className="mb-8 h-28 w-full rounded-2xl" />
      ) : error ? null : (
        <div className="mb-10 rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {cafeName ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                    <Coffee className="size-3.5" />
                    {cafeName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    <Coffee className="size-3.5" />
                    Studi kasus kafe
                  </span>
                )}
                <span className="text-xs tabular-nums text-muted-foreground">
                  {done} dari {total} materi selesai ({percent}%)
                </span>
              </div>

              <div className="h-2 max-w-md overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {nextItem ? (
                <p className="text-sm text-muted-foreground">
                  {done === 0 ? "Mulai dari: " : done === total ? "Semua selesai! Ulangi dari: " : "Lanjut ke: "}
                  <span className="font-medium text-foreground">{nextItem.lesson.title}</span>
                </p>
              ) : null}
            </div>

            {nextItem ? (
              <Button asChild className="w-full shrink-0 sm:w-auto">
                <Link to={`/learn/${nextItem.lesson.slug}`}>
                  {done === 0 ? "Mulai belajar" : done === total ? "Buka materi" : "Lanjutkan belajar"}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      )}

      <div className="space-y-10">
        {ROADMAP.map((stage) => {
          const stageDone = stage.lessons.filter((lesson) => completed.has(lesson.slug)).length
          const isStageComplete = stage.lessons.length > 0 && stageDone === stage.lessons.length

          return (
            <section key={stage.id}>
              <div className="mb-3 flex items-start gap-3">
                <span
                  className={
                    isStageComplete
                      ? "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                      : "flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground"
                  }
                >
                  {isStageComplete ? <Check className="size-4" /> : stage.number}
                </span>
                <div className="flex flex-1 items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">{stage.title}</h2>
                    <p className="text-sm text-muted-foreground">{stage.description}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                    {stageDone}/{stage.lessons.length}
                  </span>
                </div>
              </div>

              <ul className="divide-y overflow-hidden rounded-2xl border bg-card sm:ml-11">
                {stage.lessons.map((lesson, lessonIndex) => {
                  const isDone = completed.has(lesson.slug)
                  const isNext = nextItem?.lesson.slug === lesson.slug && done < total

                  return (
                    <li key={lesson.slug}>
                      <Link
                        to={`/learn/${lesson.slug}`}
                        className="flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-muted/50"
                      >
                        <span
                          aria-hidden="true"
                          className={
                            isDone
                              ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                              : isNext
                                ? "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary text-[11px] font-semibold text-primary"
                                : "flex size-6 shrink-0 items-center justify-center rounded-full border border-muted-foreground/30 text-[11px] font-medium tabular-nums text-muted-foreground"
                          }
                        >
                          {isDone ? <Check className="size-3.5" /> : lessonIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2 font-medium">
                            <span>{lesson.title}</span>
                            {isDone ? <span className="sr-only"> (selesai)</span> : null}
                            {isNext ? (
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                                Berikutnya
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 block text-sm text-muted-foreground">{lesson.summary}</span>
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
