import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock, Coffee, Lock } from "lucide-react"
import { ALL_LESSONS, ROADMAP, estimateReadingMinutes, interpolateCafe, isLessonDone, isLessonUnlocked } from "@/data/roadmap"
import { useLearn } from "@/context/LearnContext"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function RoadmapPage() {
  const { completed, progressLoading: loading, progressError: error, cafeName } = useLearn()

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => isLessonDone(item.lesson, completed, cafeName)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const nextItem =
    ALL_LESSONS.find(
      (item) => !isLessonDone(item.lesson, completed, cafeName) && isLessonUnlocked(item.lesson.slug, completed, cafeName),
    ) ??
    ALL_LESSONS.find((item) => !isLessonDone(item.lesson, completed, cafeName)) ??
    ALL_LESSONS[0]
  const totalMinutes = ALL_LESSONS.reduce((sum, item) => sum + estimateReadingMinutes(item.lesson), 0)

  return (
    <>
      <PageHeader
        title="Belajar Akuntansi"
        description="Ikuti studi kasus merintis warkop dari teras rumah modal Rp 150.000 sampai laporan keuangan seimbang."
      />

      {loading ? (
        <Skeleton className="mb-8 h-28 w-full rounded-2xl" />
      ) : error ? null : (
        <div className="mb-10 rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {cafeName ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3 py-1 text-xs font-medium text-amber-900 dark:text-amber-300">
                    <Coffee className="size-3.5" aria-hidden="true" />
                    {cafeName}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground/80">
                    <Coffee className="size-3.5" aria-hidden="true" />
                    Studi kasus warkop
                  </span>
                )}
                <span className="text-xs font-medium tabular-nums text-foreground/75">
                  {done} dari {total} materi selesai ({percent}%)
                </span>
                <span className="inline-flex items-center gap-1 text-xs tabular-nums text-foreground/65">
                  <Clock className="size-3" aria-hidden="true" />~{totalMinutes} mnt total
                </span>
              </div>

              <div className="h-2 max-w-md overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {nextItem ? (
                <p className="text-sm text-foreground/75">
                  {done === 0 ? "Mulai dari: " : done === total ? "Semua selesai! Ulangi dari: " : "Lanjut ke: "}
                  <span className="font-medium text-foreground">
                    {interpolateCafe(nextItem.lesson.title, cafeName)}
                  </span>
                </p>
              ) : null}
            </div>

            {nextItem ? (
              <Button asChild className="min-h-11 w-full shrink-0 sm:w-auto">
                <Link to={`/learn/${nextItem.lesson.slug}`}>
                  {done === 0 ? "Mulai belajar" : done === total ? "Buka materi" : "Lanjutkan belajar"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      )}

      <div className="space-y-10">
        {ROADMAP.map((stage) => {
          const stageDone = stage.lessons.filter((lesson) => isLessonDone(lesson, completed, cafeName)).length
          const isStageComplete = stage.lessons.length > 0 && stageDone === stage.lessons.length

          return (
            <section key={stage.id}>
              <div className="mb-3 flex items-start gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                    isStageComplete
                      ? "bg-emerald-600 text-white dark:bg-emerald-500"
                      : "bg-muted text-foreground/75",
                  )}
                >
                  {isStageComplete ? <Check className="size-4" aria-hidden="true" /> : stage.number}
                </span>
                <div className="flex flex-1 items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">{stage.title}</h2>
                    <p className="text-sm text-foreground/70">{stage.description}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-foreground/70">
                    {stageDone}/{stage.lessons.length}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 sm:ml-11">
                {stage.lessons.map((lesson, lessonIndex) => {
                  const isDone = isLessonDone(lesson, completed, cafeName)
                  const unlocked = isLessonUnlocked(lesson.slug, completed, cafeName)
                  const isNext = nextItem?.lesson.slug === lesson.slug && done < total
                  const minutes = estimateReadingMinutes(lesson)
                  const title = interpolateCafe(lesson.title, cafeName)

                  if (!unlocked) {
                    return (
                      <button
                        key={lesson.slug}
                        type="button"
                        disabled
                        className="flex min-h-14 w-full items-center gap-3.5 rounded-2xl border border-dashed bg-muted/30 px-4 py-3.5 text-left opacity-70"
                      >
                        <span
                          aria-hidden="true"
                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-foreground/50"
                        >
                          <Lock className="size-3.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2 font-medium text-foreground/65">
                            <span>{title}</span>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground/60">
                              Terkunci
                            </span>
                          </span>
                          <span className="mt-0.5 block text-sm text-foreground/55">
                            Selesaikan materi sebelumnya untuk membuka materi ini.
                          </span>
                        </span>
                      </button>
                    )
                  }

                  return (
                    <Link
                      key={lesson.slug}
                      to={`/learn/${lesson.slug}`}
                      className={cn(
                        "flex min-h-14 items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-all active:scale-[0.995]",
                        isDone
                          ? "border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15"
                          : isNext
                            ? "border-primary/40 bg-card shadow-xs hover:bg-muted/40"
                            : "bg-card hover:bg-muted/40",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                          isDone
                            ? "bg-emerald-600 text-white dark:bg-emerald-500"
                            : isNext
                              ? "border-2 border-primary text-primary"
                              : "border border-muted-foreground/35 text-foreground/75",
                        )}
                      >
                        {isDone ? <Check className="size-3.5 stroke-[2.5]" /> : lessonIndex + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 font-medium">
                          <span>{title}</span>
                          {isDone ? (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                              Selesai
                            </span>
                          ) : isNext ? (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                              Berikutnya
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-sm text-foreground/70">{lesson.summary}</span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-1 text-xs tabular-nums text-foreground/65 sm:inline-flex">
                        <Clock className="size-3" aria-hidden="true" />~{minutes} mnt
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-foreground/55" aria-hidden="true" />
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-12 border-t pt-6">
        <Button variant="outline" className="min-h-11" asChild>
          <Link to="/learn">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke Dashboard Belajar
          </Link>
        </Button>
      </div>
    </>
  )
}
