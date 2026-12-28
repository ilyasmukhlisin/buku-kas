import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  Coffee,
  LayoutDashboard,
  Lock,
  Menu,
  NotebookPen,
  WalletCards,
} from "lucide-react"
import { ALL_LESSONS, ROADMAP, interpolateCafe, isLessonDone, isLessonUnlocked } from "@/data/roadmap"
import { LearnProvider, useLearn } from "@/context/LearnContext"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import logo from "@/assets/logo.png"

const LEARN_NAV = [
  { to: "/learn", label: "Roadmap Belajar", icon: BookOpen, exact: true },
  { to: "/learn/ringkasan", label: "Ringkasan Warkop", icon: LayoutDashboard, exact: false },
  { to: "/learn/akun", label: "Akun Warkop", icon: WalletCards, exact: false },
  { to: "/learn/jurnal", label: "Jurnal Warkop", icon: NotebookPen, exact: false },
  { to: "/learn/laporan", label: "Laporan Warkop", icon: BarChart3, exact: false },
]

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
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 bg-muted/60">
      <div
        className="h-full bg-emerald-600 transition-[width] duration-150 ease-out dark:bg-emerald-500"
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
  const done = ALL_LESSONS.filter((item) => isLessonDone(item.lesson, completed, cafeName)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="flex h-full flex-col bg-emerald-950/[0.015] dark:bg-emerald-950/15">
      {/* Top branding + learning studio badge + overall progress */}
      <div className="space-y-3 border-b p-4">
        <div className="flex items-center justify-between gap-2">
          <Link to="/learn" onClick={onNavigate} className="flex items-center gap-2 font-semibold tracking-tight">
            <img src={logo} alt="" width={24} height={24} className="size-6 rounded-md object-contain" />
            <span className="text-sm">Mim Belajar</span>
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            Studio Warkop
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground/85">
              {done}/{total} selesai
            </span>
            <span className="tabular-nums text-foreground/70">{percent}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          {cafeName ? (
            <p className="flex items-center gap-1.5 pt-0.5 text-xs font-medium text-foreground/80">
              <Coffee className="size-3.5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <span className="truncate">{cafeName}</span>
            </p>
          ) : null}
        </div>
      </div>

      {/* Scrollable workspace nav + curriculum */}
      <nav aria-label="Navigasi studio belajar" className="scrollbar-minimal flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
            Pembukuan Warkop
          </p>
          {LEARN_NAV.map((item) => {
            const Icon = item.icon
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-emerald-700 text-white shadow-xs dark:bg-emerald-600"
                    : "text-foreground/80 hover:bg-muted/70 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="mt-6 space-y-5 border-t pt-5">
          {ROADMAP.map((stage) => {
            const stageDone = stage.lessons.filter((l) => isLessonDone(l, completed, cafeName)).length

            return (
              <div key={stage.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 px-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground/65">
                    Bab {stage.number}: {stage.title}
                  </h3>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-foreground/65">
                    {stageDone}/{stage.lessons.length}
                  </span>
                </div>

                <ul className="space-y-1">
                  {stage.lessons.map((lesson) => {
                    const isDone = isLessonDone(lesson, completed, cafeName)
                    const isActive = slug === lesson.slug
                    const unlocked = isLessonUnlocked(lesson.slug, completed, cafeName)
                    const title = interpolateCafe(lesson.title, cafeName)

                    if (!unlocked) {
                      return (
                        <li key={lesson.slug}>
                          <button
                            type="button"
                            disabled
                            aria-label={`${title} (terkunci)`}
                            title="Selesaikan materi sebelumnya terlebih dahulu"
                            className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-foreground/45"
                          >
                            <span
                              aria-hidden="true"
                              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground/45"
                            >
                              <Lock className="size-3" />
                            </span>
                            <span className="min-w-0 flex-1 leading-snug font-medium">{title}</span>
                          </button>
                        </li>
                      )
                    }

                    return (
                      <li key={lesson.slug}>
                        <Link
                          to={`/learn/${lesson.slug}`}
                          onClick={onNavigate}
                          className={cn(
                            "flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-all active:scale-[0.99]",
                            isActive
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : isDone
                                ? "bg-emerald-500/12 text-foreground hover:bg-emerald-500/18"
                                : "text-foreground/85 hover:bg-muted/70",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                              isActive
                                ? "border-primary-foreground/60 bg-primary-foreground/15 text-primary-foreground"
                                : isDone
                                  ? "animate-check-pop border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500"
                                  : "border-muted-foreground/40",
                            )}
                          >
                            {isDone ? <Check className="size-3 stroke-[3]" /> : null}
                          </span>
                          <span className="min-w-0 flex-1 leading-snug font-medium">{title}</span>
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

      {/* Bottom switch to /app */}
      <div className="border-t p-3">
        <Button variant="outline" className="min-h-10 w-full justify-start" asChild>
          <Link to="/app" onClick={onNavigate}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Buka Aplikasi (/app)
          </Link>
        </Button>
      </div>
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

      {/* Desktop studio sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-background lg:block">
        <CurriculumSidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:hidden">
        <Link to="/learn" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src={logo} alt="" width={24} height={24} className="size-6 rounded-md object-contain" />
          <span className="text-sm">Mim Belajar</span>
        </Link>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="min-h-10">
              <Menu className="size-4" aria-hidden="true" />
              Menu Belajar
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Menu Studio Belajar</SheetTitle>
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
