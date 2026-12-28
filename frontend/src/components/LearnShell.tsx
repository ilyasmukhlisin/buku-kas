import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { ArrowLeft, BookOpen, Check, Coffee, Menu } from "lucide-react"
import { ALL_LESSONS, ROADMAP, estimateReadingMinutes, interpolateCafe } from "@/data/roadmap"
import { LearnProvider, useLearn } from "@/context/LearnContext"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import logo from "@/assets/logo.png"

function ReadingProgressBar() {
  const { slug } = useParams()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setProgress(0)
    if (!slug) return

    function handleScroll() {
      const doc = document.documentElement
      const scrollTop = window.scrollY || doc.scrollTop
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (scrollable <= 0) {
        setProgress(100)
        return
      }
      setProgress(Math.min(100, Math.max(0, Math.round((scrollTop / scrollable) * 100))))
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [slug])

  if (!slug) return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-1 bg-muted/60"
    >
      <div
        className="h-full bg-primary transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

function CurriculumSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { slug } = useParams()
  const { pathname } = useLocation()
  const { completed, cafeName } = useLearn()

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => completed.has(item.lesson.slug)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 border-b p-4">
        <div className="flex items-center justify-between gap-2">
          <Link to="/learn" onClick={onNavigate} className="flex items-center gap-2 font-semibold tracking-tight">
            <img src={logo} alt="" className="size-6 rounded-md object-contain" />
            <span className="text-sm">Mim Akunting</span>
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            <BookOpen className="size-3" />
            Belajar
          </span>
        </div>

        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
          <Link to="/app" onClick={onNavigate}>
            <ArrowLeft className="size-3.5" />
            Kembali ke Aplikasi
          </Link>
        </Button>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground/80">
              {done}/{total} selesai
            </span>
            <span className="tabular-nums text-muted-foreground">{percent}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          {cafeName ? (
            <p className="flex items-center gap-1.5 pt-0.5 text-[11px] text-muted-foreground">
              <Coffee className="size-3 shrink-0" />
              <span className="truncate">{cafeName}</span>
            </p>
          ) : null}
        </div>
      </div>

      <nav aria-label="Daftar materi belajar" className="flex-1 overflow-y-auto p-3">
        <Link
          to="/learn"
          onClick={onNavigate}
          className={cn(
            "mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/learn"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          <BookOpen className="size-4 shrink-0" />
          Ringkasan Roadmap
        </Link>

        <div className="space-y-5">
          {ROADMAP.map((stage) => {
            const stageDone = stage.lessons.filter((l) => completed.has(l.slug)).length

            return (
              <div key={stage.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 px-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Bab {stage.number} · {stage.title}
                  </h3>
                  <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                    {stageDone}/{stage.lessons.length}
                  </span>
                </div>

                <ul className="space-y-1">
                  {stage.lessons.map((lesson) => {
                    const isDone = completed.has(lesson.slug)
                    const isActive = slug === lesson.slug
                    const minutes = estimateReadingMinutes(lesson)

                    return (
                      <li key={lesson.slug}>
                        <Link
                          to={`/learn/${lesson.slug}`}
                          onClick={onNavigate}
                          className={cn(
                            "flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors",
                            isActive
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : isDone
                                ? "bg-emerald-500/10 text-foreground hover:bg-emerald-500/15"
                                : "text-foreground/85 hover:bg-muted/70",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                              isActive
                                ? "border-primary-foreground/60 bg-primary-foreground/15 text-primary-foreground"
                                : isDone
                                  ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500"
                                  : "border-muted-foreground/30",
                            )}
                          >
                            {isDone ? <Check className="size-2.5 stroke-[3]" /> : null}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug font-medium">
                              {interpolateCafe(lesson.title, cafeName)}
                            </span>
                            <span
                              className={cn(
                                "mt-0.5 block text-[10px] tabular-nums",
                                isActive ? "text-primary-foreground/75" : "text-muted-foreground",
                              )}
                            >
                              ~{minutes} mnt baca
                            </span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

function LearnShellInner() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="min-h-svh bg-muted/20">
      <ReadingProgressBar />

      {/* Desktop curriculum sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-background lg:block">
        <CurriculumSidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:hidden">
        <Link to="/learn" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src={logo} alt="" className="size-6 rounded-md object-contain" />
          <span className="text-sm">Belajar Akuntansi</span>
        </Link>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <Menu className="size-4" />
              Materi
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Daftar materi belajar</SheetTitle>
            </SheetHeader>
            <CurriculumSidebar onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>

      <main className="lg:pl-72">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export function LearnShell() {
  return (
    <LearnProvider>
      <LearnShellInner />
    </LearnProvider>
  )
}
