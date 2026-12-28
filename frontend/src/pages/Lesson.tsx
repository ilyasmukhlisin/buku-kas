import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Loader2,
  Lock,
  NotebookPen,
} from "lucide-react"
import { toast } from "sonner"
import {
  ALL_LESSONS,
  estimateReadingMinutes,
  findLesson,
  interpolateCafe,
  isLessonDone,
  isLessonUnlocked,
  type SetupOption,
} from "@/data/roadmap"
import { useLearn } from "@/context/LearnContext"
import { formatLongDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { JournalTableView } from "@/components/JournalTableView"
import { MissionJournalPractice } from "@/components/MissionJournalPractice"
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

export function LessonPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const item = slug ? findLesson(slug) : undefined
  const {
    completed,
    progressLoading,
    progressError,
    toggleLesson,
    markLocalCompleted,
    cafeName,
    cafeLoading,
    cafeSaving,
    startCase,
    celebrate,
  } = useLearn()

  const [cafeModalOpen, setCafeModalOpen] = useState(false)
  const [journalAlertOpen, setJournalAlertOpen] = useState(false)
  const [cafeInput, setCafeInput] = useState("")
  const [cafeError, setCafeError] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<SetupOption | null>(null)
  const [justRecorded, setJustRecorded] = useState(false)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    setSelectedOption(null)
    setJustRecorded(false)
    setCafeModalOpen(false)
    setJournalAlertOpen(false)
    setCafeError(null)
  }, [slug])

  useEffect(() => {
    if (cafeName && !cafeInput) {
      setCafeInput(cafeName)
    }
  }, [cafeName, cafeInput])

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Pelajaran tidak ditemukan</h1>
        <p className="text-sm text-foreground/75">Materi yang kamu cari belum tersedia.</p>
        <Button variant="outline" className="min-h-11" asChild>
          <Link to="/learn">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke Roadmap
          </Link>
        </Button>
      </div>
    )
  }

  const { lesson, stage } = item
  const nameStepIndex = ALL_LESSONS.findIndex((entry) => Boolean(entry.lesson.setup?.nameStep))
  const currentIndex = ALL_LESSONS.findIndex((entry) => entry.lesson.slug === lesson.slug)
  const blockedByCafeName =
    !cafeLoading && nameStepIndex !== -1 && currentIndex > nameStepIndex && !cafeName?.trim()
  const unlocked = progressLoading || cafeLoading || isLessonUnlocked(lesson.slug, completed, cafeName)
  const nextUnlocked =
    (blockedByCafeName ? ALL_LESSONS[nameStepIndex] : undefined) ??
    ALL_LESSONS.find((entry) => !completed.has(entry.lesson.slug)) ??
    ALL_LESSONS[0]

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex size-11 items-center justify-center rounded-full bg-muted text-foreground/70">
          <Lock className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
          {blockedByCafeName ? "Beri nama warkopmu dulu" : "Materi ini masih terkunci"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75">
          {blockedByCafeName
            ? "Kamu belum mengisi nama warkop di materi pertama. Isi dulu agar nama warkopmu tersimpan dan muncul otomatis di seluruh cerita."
            : "Selesaikan materi sebelumnya terlebih dahulu agar alur cerita dan pencatatan akun warkopmu tetap runtut."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {nextUnlocked ? (
            <Button className="min-h-11" asChild>
              <Link to={`/learn/${nextUnlocked.lesson.slug}`}>
                {blockedByCafeName
                  ? "Kembali ke materi pertama"
                  : `Lanjut ke: ${interpolateCafe(nextUnlocked.lesson.title, cafeName)}`}
              </Link>
            </Button>
          ) : null}
          <Button variant="outline" className="min-h-11" asChild>
            <Link to="/learn">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke Roadmap
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const index = ALL_LESSONS.findIndex((entry) => entry.lesson.slug === lesson.slug)
  const previous = index > 0 ? ALL_LESSONS[index - 1] : null
  const next = index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null
  const isCompleted = isLessonDone(lesson, completed, cafeName)
  const minutes = estimateReadingMinutes(lesson)
  const fmt = (text: string) => interpolateCafe(text, cafeName)

  function handleSelectOption(option: SetupOption) {
    const wasAlreadyCorrect = selectedOption?.label === option.label && option.correct
    setSelectedOption(option)
    if (option.correct && !wasAlreadyCorrect) {
      celebrate()
    }
  }

  const needsJournal = Boolean(lesson.exercise) && !isCompleted && !justRecorded

  async function markCompleteAndGoNext() {
    if (!next) return

    if (lesson.setup?.nameStep && !cafeName?.trim()) {
      setCafeError(null)
      setCafeModalOpen(true)
      return
    }

    if (needsJournal) {
      setJournalAlertOpen(true)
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
      celebrate()
      toast.success(`Warkop "${trimmed}" siap dibuka!`)
      if (next) {
        navigate(`/learn/${next.lesson.slug}`)
      }
    } catch (err) {
      setCafeError(err instanceof Error ? err.message : "Gagal menyimpan nama warkop.")
    }
  }

  return (
    <article className="mx-auto max-w-3xl pb-10">
      <header className="border-b pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-foreground/65">
          <span className="font-medium">
            Bab {stage.number}: {stage.title}
          </span>
          <span className="tabular-nums text-xs">
            Materi {index + 1} dari {ALL_LESSONS.length}
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-semibold leading-[1.18] tracking-tight text-balance sm:text-4xl">
          {fmt(lesson.title)}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
          {fmt(lesson.summary)}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground/70">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="size-3.5" aria-hidden="true" />~{minutes} mnt baca
          </span>

          {lesson.date ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" />
              {formatLongDate(lesson.date)}
            </span>
          ) : null}

          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="animate-check-pop size-3" aria-hidden="true" />
              Selesai
            </span>
          ) : null}
        </div>
      </header>

      <div className="mt-8 space-y-8">
        <div className="space-y-5 text-[15.5px] leading-[1.75] text-foreground/90 sm:text-base">
          {lesson.story.map((block, blockIndex) => {
            if (block.type === "paragraph") {
              return <p key={blockIndex}>{fmt(block.text)}</p>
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
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground/65">Pemanasan singkat</p>
            <h2 className="mt-1.5 text-base font-semibold leading-snug sm:text-lg">
              {fmt(lesson.setup.capitalQuestion.question)}
            </h2>
            <div className="mt-4 grid gap-2.5">
              {lesson.setup.capitalQuestion.options.map((option) => {
                const isSelected = selectedOption?.label === option.label
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleSelectOption(option)}
                    className={cn(
                      "min-h-11 rounded-xl border px-4 py-3 text-left text-sm transition-all active:scale-[0.995]",
                      isSelected
                        ? option.correct
                          ? "border-emerald-500/60 bg-emerald-500/12 font-medium text-foreground"
                          : "border-amber-500/60 bg-amber-500/12 font-medium text-foreground"
                        : "bg-background hover:bg-muted/60",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span>{option.label}</span>
                      {isSelected && option.correct ? (
                        <CheckCircle2 className="animate-check-pop size-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </div>
            {selectedOption ? (
              <p
                role="status"
                className={cn(
                  "mt-3.5 text-sm font-medium",
                  selectedOption.correct
                    ? "text-emerald-800 dark:text-emerald-300"
                    : "text-amber-800 dark:text-amber-300",
                )}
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
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="size-4" aria-hidden="true" />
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

      {/* Bottom navigation + back button placed at the bottom */}
      <footer className="mt-12 space-y-4 border-t pt-6">
        <nav aria-label="Navigasi materi" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {previous ? (
            <Link
              to={`/learn/${previous.lesson.slug}`}
              className="group flex min-h-14 flex-col justify-center gap-1 rounded-xl border bg-card px-4 py-3 transition-all hover:bg-muted/50 active:scale-[0.99]"
            >
              <span className="inline-flex items-center gap-1 text-xs text-foreground/65">
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Sebelumnya
              </span>
              <span className="truncate text-sm font-medium group-hover:underline">
                {fmt(previous.lesson.title)}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {next ? (
            <button
              type="button"
              disabled={advancing}
              onClick={markCompleteAndGoNext}
              className="group flex min-h-14 flex-col items-end justify-center gap-1 rounded-xl bg-primary px-4 py-3 text-right text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1 text-xs text-primary-foreground/80">
                {advancing ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
                Berikutnya
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </span>
              <span className="w-full truncate text-sm font-medium">{fmt(next.lesson.title)}</span>
            </button>
          ) : (
            <Button
              type="button"
              className="min-h-14 rounded-xl"
              onClick={async () => {
                if (needsJournal) {
                  setJournalAlertOpen(true)
                  return
                }
                if (!isCompleted && !progressError) {
                  await toggleLesson(lesson.slug, true)
                }
                celebrate()
                toast.success("Selamat! Kamu telah menyelesaikan seluruh materi warkop.")
                navigate("/learn")
              }}
            >
              Selesaikan semua materi
            </Button>
          )}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button variant="ghost" className="min-h-10 text-foreground/75" asChild>
            <Link to="/learn/roadmap">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke Roadmap
            </Link>
          </Button>
          <Button variant="ghost" className="min-h-10 text-foreground/75" asChild>
            <Link to="/learn">Ke Dashboard Belajar</Link>
          </Button>
        </div>
      </footer>

      {/* Journal required alert modal */}
      <Dialog open={journalAlertOpen} onOpenChange={setJournalAlertOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <NotebookPen className="size-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              Selesaikan jurnal dulu
            </DialogTitle>
            <DialogDescription>
              Latihan catat jurnal di materi ini belum tercatat dengan benar. Lengkapi formulir jurnal lalu tekan{" "}
              <strong className="font-medium text-foreground">Cek &amp; catat jurnal</strong> sebelum lanjut ke materi
              berikutnya.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              className="min-h-10"
              onClick={() => {
                setJournalAlertOpen(false)
                document.getElementById("mission-practice")?.scrollIntoView({ behavior: "smooth", block: "center" })
              }}
            >
              Kerjakan jurnal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Warkop naming modal triggered when advancing from story intro */}
      <Dialog open={cafeModalOpen} onOpenChange={setCafeModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coffee className="size-4" aria-hidden="true" />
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
                className="h-11 text-base md:h-9 md:text-sm"
              />
              {cafeError ? <p className="text-xs text-destructive">{cafeError}</p> : null}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" className="min-h-10" onClick={() => setCafeModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="min-h-10" disabled={cafeSaving}>
                {cafeSaving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                Simpan &amp; lanjut
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  )
}
