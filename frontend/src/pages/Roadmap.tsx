import { Link } from "react-router-dom"
import { ArrowRight, Check, ChevronRight, Clock, Coffee } from "lucide-react"
import { ALL_LESSONS, ROADMAP, estimateReadingMinutes, interpolateCafe } from "@/data/roadmap"
import { useLearn } from "@/context/LearnContext"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function RoadmapPage() {
  const { completed, progressLoading: loading, progressError: error, cafeName } = useLearn()

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => completed.has(item.lesson.slug)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const nextItem = ALL_LESSONS.find((item) => !completed.has(item.lesson.slug)) ?? ALL_LESSONS[0]
  const totalMinutes = ALL_LESSONS.reduce((sum, item) => sum + estimateReadingMinutes(item.lesson), 0)

  return (
    <>
      <PageHeader
        title="Belajar"
        description="Ikuti studi kasus merintis warkop dari teras rumah modal Rp 150.000 sampai laporan keuangan seimbang."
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
                    Studi kasus warkop
                  </span>
                )}
                <span className="text-xs tabular-nums text-muted-foreground">
                  {done} dari {total} materi selesai ({percent}%)
                </span>
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
                  <Clock className="size-3" />~{totalMinutes} mnt total
                </span>
              </div>

              <div className="h-2 max-w-md overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {nextItem ? (
                <p className="text-sm text-muted-foreground">
                  {done === 0 ? "Mulai dari: " : done === total ? "Semua selesai! Ulangi dari: " : "Lanjut ke: "}
                  <span className="font-medium text-foreground">
                    {interpolateCafe(nextItem.lesson.title, cafeName)}
                  </span>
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
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                    isStageComplete
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-muted text-muted-foreground",
                  )}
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

              <div className="space-y-2 sm:ml-11">
                {stage.lessons.map((lesson, lessonIndex) => {
                  const isDone = completed.has(lesson.slug)
                  const isNext = nextItem?.lesson.slug === lesson.slug && done < total
                  const minutes = estimateReadingMinutes(lesson)

                  return (
                    <Link
                      key={lesson.slug}
                      to={`/learn/${lesson.slug}`}
                      className={cn(
                        "flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-colors",
                        isDone
                          ? "border-emerald-500/25 bg-emerald-500/8 hover:bg-emerald-500/12"
                          : isNext
                            ? "border-primary/30 bg-card shadow-xs hover:bg-muted/40"
                            : "bg-card hover:bg-muted/40",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                          isDone
                            ? "bg-emerald-600 text-white dark:bg-emerald-500"
                            : isNext
                              ? "border-2 border-primary text-primary"
                              : "border border-muted-foreground/30 text-muted-foreground",
                        )}
                      >
                        {isDone ? <Check className="size-3.5 stroke-[2.5]" /> : lessonIndex + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 font-medium">
                          <span>{interpolateCafe(lesson.title, cafeName)}</span>
                          {isDone ? (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              Selesai
                            </span>
                          ) : isNext ? (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                              Berikutnya
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">{lesson.summary}</span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground sm:inline-flex">
                        <Clock className="size-3" />~{minutes} mnt
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
