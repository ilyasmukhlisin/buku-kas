import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Coffee, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { ALL_LESSONS, findLesson, interpolateCafe, type SetupOption } from "@/data/roadmap"
import { useCaseStudy } from "@/lib/useCaseStudy"
import { useLessonProgress } from "@/lib/useLessonProgress"
import { JournalTableView } from "@/components/JournalTableView"
import { MissionJournalPractice } from "@/components/MissionJournalPractice"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

export function LessonPage() {
  const { slug } = useParams()
  const item = slug ? findLesson(slug) : undefined
  const {
    completed,
    loading: progressLoading,
    error: progressError,
    saving,
    saveError,
    toggle,
    markLocalCompleted,
  } = useLessonProgress()
  const { cafeName, saving: savingCafe, startCase } = useCaseStudy()

  const [cafeInput, setCafeInput] = useState("")
  const [selectedOption, setSelectedOption] = useState<SetupOption | null>(null)
  const [justRecorded, setJustRecorded] = useState(false)

  useEffect(() => {
    setSelectedOption(null)
    setJustRecorded(false)
  }, [slug])

  useEffect(() => {
    if (cafeName && !cafeInput) {
      setCafeInput(cafeName)
    }
  }, [cafeName, cafeInput])

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Pelajaran tidak ditemukan</h1>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/learn">
            <ArrowLeft />
            Kembali ke roadmap
          </Link>
        </Button>
      </div>
    )
  }

  const { lesson, stage } = item
  const index = ALL_LESSONS.findIndex((entry) => entry.lesson.slug === lesson.slug)
  const previous = index > 0 ? ALL_LESSONS[index - 1] : null
  const next = index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null
  const isCompleted = completed.has(lesson.slug)
  const fmt = (text: string) => interpolateCafe(text, cafeName)

  async function handleStartCafe(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = cafeInput.trim()
    if (!trimmed) return
    try {
      await startCase(trimmed)
      toast.success(`Kafe "${trimmed}" siap dibuka!`)
    } catch {
      // handled by hook error state
    }
  }

  return (
    <article className="mx-auto max-w-3xl pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-4" />
          Roadmap belajar
        </Link>

        <span className="text-xs tabular-nums text-muted-foreground">
          Materi {index + 1} dari {ALL_LESSONS.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Bab {stage.number} · {stage.title}
        </span>
        {cafeName ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
            <Coffee className="size-3" />
            {cafeName}
          </span>
        ) : null}
      </div>

      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
      <p className="mt-2 text-muted-foreground">{lesson.summary}</p>

      {!progressError ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3">
          <label htmlFor="lesson-completed" className="text-sm font-medium">
            Tandai selesai
          </label>
          <Switch
            id="lesson-completed"
            checked={isCompleted}
            disabled={progressLoading || saving === lesson.slug}
            onCheckedChange={(checked) => toggle(lesson.slug, checked)}
          />
        </div>
      ) : null}
      {saveError ? (
        <div className="mt-3">
          <InlineAlert message={saveError} />
        </div>
      ) : null}

      <div className="mt-8 space-y-8">
        {lesson.setup?.nameStep && !cafeName ? (
          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Coffee className="size-4" />
              Mulai studi kasus kafe
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lesson.setup.nameStep.prompt}</p>
            <form onSubmit={handleStartCafe} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Input
                value={cafeInput}
                onChange={(e) => setCafeInput(e.target.value)}
                placeholder={lesson.setup.nameStep.placeholder ?? "Contoh: Kafe Senja"}
                maxLength={80}
                required
                className="flex-1"
              />
              <Button type="submit" disabled={savingCafe || !cafeInput.trim()}>
                {savingCafe ? <Loader2 className="size-4 animate-spin" /> : null}
                Simpan nama kafe
              </Button>
            </form>
          </section>
        ) : null}

        {lesson.setup?.capitalQuestion ? (
          <section className="rounded-2xl border bg-muted/20 p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Pemanasan singkat</p>
            <h2 className="mt-1.5 text-base font-semibold leading-snug">
              {fmt(lesson.setup.capitalQuestion.question)}
            </h2>
            <div className="mt-4 grid gap-2">
              {lesson.setup.capitalQuestion.options.map((option) => {
                const isSelected = selectedOption?.label === option.label
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setSelectedOption(option)}
                    className={
                      isSelected
                        ? option.correct
                          ? "rounded-xl border border-emerald-500/60 bg-emerald-500/10 px-4 py-3 text-left text-sm font-medium transition-colors"
                          : "rounded-xl border border-amber-500/60 bg-amber-500/10 px-4 py-3 text-left text-sm font-medium transition-colors"
                        : "rounded-xl border bg-background px-4 py-3 text-left text-sm transition-colors hover:bg-muted/60"
                    }
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
            {selectedOption ? (
              <p
                className={
                  selectedOption.correct
                    ? "mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400"
                    : "mt-3 text-sm font-medium text-amber-700 dark:text-amber-400"
                }
              >
                {selectedOption.feedback}
              </p>
            ) : null}
          </section>
        ) : null}

        <div className="space-y-5">
          {lesson.story.map((block, blockIndex) => {
            if (block.type === "paragraph") {
              return (
                <p key={blockIndex} className="leading-relaxed text-foreground/90">
                  {fmt(block.text)}
                </p>
              )
            }
            if (block.type === "journalTable") {
              return (
                <div key={blockIndex} className="py-1">
                  <JournalTableView caption={block.caption ? fmt(block.caption) : undefined} lines={block.lines} />
                </div>
              )
            }
            return null
          })}
        </div>

        {lesson.exercise ? (
          <MissionJournalPractice
            slug={lesson.slug}
            expectedDate={lesson.date}
            description={fmt(lesson.description ?? lesson.title)}
            exercise={{
              ...lesson.exercise,
              prompt: fmt(lesson.exercise.prompt),
            }}
            hints={lesson.hints?.map((hint) => ({
              text: fmt(hint.text),
              table: hint.table
                ? {
                    ...hint.table,
                    caption: hint.table.caption ? fmt(hint.table.caption) : undefined,
                  }
                : undefined,
            }))}
            revealNote={lesson.revealNote ? fmt(lesson.revealNote) : undefined}
            isCompleted={isCompleted}
            onRecorded={() => {
              setJustRecorded(true)
              markLocalCompleted(lesson.slug)
            }}
          />
        ) : null}

        {lesson.after && lesson.after.length > 0 && (isCompleted || justRecorded) ? (
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {justRecorded ? <Sparkles className="size-4" /> : <CheckCircle2 className="size-4" />}
              Ringkasan misi
            </div>
            <div className="mt-2 space-y-2">
              {lesson.after.map((text, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-foreground/90">
                  {fmt(text)}
                </p>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <nav className="mt-12 flex items-stretch justify-between gap-4 border-t pt-5">
        {previous ? (
          <Link
            to={`/learn/${previous.lesson.slug}`}
            className="group -ml-2 flex min-w-0 flex-1 flex-col gap-1 rounded-lg p-2 transition-colors hover:bg-muted/50"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5" />
              Sebelumnya
            </span>
            <span className="truncate text-sm font-medium group-hover:underline">{previous.lesson.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}

        {next ? (
          <Link
            to={`/learn/${next.lesson.slug}`}
            className="group -mr-2 flex min-w-0 flex-1 flex-col items-end gap-1 rounded-lg p-2 text-right transition-colors hover:bg-muted/50"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Berikutnya
              <ChevronRight className="size-3.5" />
            </span>
            <span className="w-full truncate text-sm font-medium group-hover:underline">{next.lesson.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </article>
  )
}
