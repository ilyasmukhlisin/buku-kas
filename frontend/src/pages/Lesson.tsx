import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Loader2,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"
import { ALL_LESSONS, estimateReadingMinutes, findLesson, interpolateCafe, type SetupOption } from "@/data/roadmap"
import { useLearn } from "@/context/LearnContext"
import { JournalTableView } from "@/components/JournalTableView"
import { MissionJournalPractice } from "@/components/MissionJournalPractice"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export function LessonPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const item = slug ? findLesson(slug) : undefined
  const {
    completed,
    progressLoading,
    progressError,
    savingSlug,
    saveError,
    toggleLesson,
    markLocalCompleted,
    cafeName,
    cafeSaving,
    startCase,
  } = useLearn()

  const [cafeModalOpen, setCafeModalOpen] = useState(false)
  const [cafeInput, setCafeInput] = useState("")
  const [cafeError, setCafeError] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<SetupOption | null>(null)
  const [justRecorded, setJustRecorded] = useState(false)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    setSelectedOption(null)
    setJustRecorded(false)
    setCafeModalOpen(false)
    setCafeError(null)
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
  const minutes = estimateReadingMinutes(lesson)
  const fmt = (text: string) => interpolateCafe(text, cafeName)

  async function markCompleteAndGoNext() {
    if (!next) return

    if (lesson.setup?.nameStep && !cafeName) {
      setCafeError(null)
      setCafeModalOpen(true)
      return
    }

    setAdvancing(true)
    try {
      if (!isCompleted && !progressError) {
        await toggleLesson(lesson.slug, true)
      }
      navigate(`/learn/${next.lesson.slug}`)
    } finally {
      setAdvancing(false)
    }
  }

  async function handleSaveCafeAndContinue(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = cafeInput.trim()
    if (!trimmed) {
      setCafeError("Isi nama warkop dulu ya.")
      return
    }

    setCafeError(null)
    try {
      await startCase(trimmed)
      if (!isCompleted && !progressError) {
        await toggleLesson(lesson.slug, true)
      }
      setCafeModalOpen(false)
      toast.success(`Warkop "${trimmed}" siap dibuka!`)
      if (next) {
        navigate(`/learn/${next.lesson.slug}`)
      }
    } catch (err) {
      setCafeError(err instanceof Error ? err.message : "Gagal menyimpan nama warkop.")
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

        <div className="flex items-center gap-3 text-xs tabular-nums text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />~{minutes} mnt baca
          </span>
          <span>
            Materi {index + 1} dari {ALL_LESSONS.length}
          </span>
        </div>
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

      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{fmt(lesson.title)}</h1>
      <p className="mt-2 text-muted-foreground">{fmt(lesson.summary)}</p>

      {!progressError ? (
        <div
          className={
            isCompleted
              ? "mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 transition-colors"
              : "mt-5 flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3 transition-colors"
          }
        >
          <label htmlFor="lesson-completed" className="flex items-center gap-2 text-sm font-medium">
            {isCompleted ? (
              <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
            ) : null}
            {isCompleted ? "Materi selesai" : "Tandai selesai"}
          </label>
          <Switch
            id="lesson-completed"
            checked={isCompleted}
            disabled={progressLoading || savingSlug === lesson.slug}
            onCheckedChange={(checked) => toggleLesson(lesson.slug, checked)}
          />
        </div>
      ) : null}
      {saveError ? (
        <div className="mt-3">
          <InlineAlert message={saveError} />
        </div>
      ) : null}

      <div className="mt-8 space-y-8">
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
                  <JournalTableView
                    caption={block.caption ? fmt(block.caption) : undefined}
                    note={block.note ? fmt(block.note) : undefined}
                    lines={block.lines}
                  />
                </div>
              )
            }
            return null
          })}
        </div>

        {lesson.setup?.capitalQuestion ? (
          <section className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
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

        {lesson.exercise ? (
          <MissionJournalPractice
            slug={lesson.slug}
            expectedDate={lesson.date}
            description={fmt(lesson.description ?? lesson.title)}
            exercise={{
              ...lesson.exercise,
              prompt: fmt(lesson.exercise.prompt),
              notePlaceholder: lesson.exercise.notePlaceholder ? fmt(lesson.exercise.notePlaceholder) : undefined,
            }}
            hints={lesson.hints?.map((hint) => ({
              text: fmt(hint.text),
              table: hint.table
                ? {
                    ...hint.table,
                    caption: hint.table.caption ? fmt(hint.table.caption) : undefined,
                    note: hint.table.note ? fmt(hint.table.note) : undefined,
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

        {lesson.after && lesson.after.length > 0 && (isCompleted || justRecorded || !lesson.exercise) ? (
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/8 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {justRecorded ? <Sparkles className="size-4" /> : <CheckCircle2 className="size-4" />}
              Ringkasan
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
            <span className="truncate text-sm font-medium group-hover:underline">
              {fmt(previous.lesson.title)}
            </span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}

        {next ? (
          <button
            type="button"
            disabled={advancing}
            onClick={markCompleteAndGoNext}
            className="group -mr-2 flex min-w-0 flex-1 cursor-pointer flex-col items-end gap-1 rounded-lg p-2 text-right transition-colors hover:bg-muted/50 disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              {advancing ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Berikutnya
              <ChevronRight className="size-3.5" />
            </span>
            <span className="w-full truncate text-sm font-medium group-hover:underline">
              {fmt(next.lesson.title)}
            </span>
          </button>
        ) : (
          <span className="flex-1" />
        )}
      </nav>

      {/* Warkop naming modal triggered when advancing from story intro */}
      <Dialog open={cafeModalOpen} onOpenChange={setCafeModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coffee className="size-4" />
              Beri nama warkopmu
            </DialogTitle>
            <DialogDescription>
              {lesson.setup?.nameStep?.prompt ??
                "Sebelum lanjut ke materi berikutnya, tentukan nama warkop kecilmu di depan rumah."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCafeAndContinue} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="warkop-name">Nama warkop</Label>
              <Input
                id="warkop-name"
                autoFocus
                value={cafeInput}
                onChange={(e) => {
                  setCafeError(null)
                  setCafeInput(e.target.value)
                }}
                placeholder={lesson.setup?.nameStep?.placeholder ?? "Contoh: Warkop Pojok Teras"}
                maxLength={80}
              />
              {cafeError ? <p className="text-xs text-destructive">{cafeError}</p> : null}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCafeModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={cafeSaving}>
                {cafeSaving ? <Loader2 className="size-4 animate-spin" /> : null}
                Simpan &amp; lanjut
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  )
}
