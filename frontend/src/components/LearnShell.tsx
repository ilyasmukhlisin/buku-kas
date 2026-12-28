import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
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

const HUB_NAV = [
  { to: "/learn", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/learn/roadmap", label: "Roadmap", icon: BookOpen, exact: false },
  { to: "/learn/akun", label: "Akun", icon: WalletCards, exact: false },
  { to: "/learn/jurnal", label: "Jurnal", icon: NotebookPen, exact: false },
  { to: "/learn/laporan", label: "Laporan", icon: BarChart3, exact: false },
]

function ReadingProgressBar({ active }: { active: boolean }) {
  const { pathname } = useLocation()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setProgress(0)
    if (!active) return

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
  }, [active, pathname])

  if (!active) return null

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 bg-muted/60">
      <div
        className="h-full bg-emerald-600 transition-[width] duration-150 ease-out dark:bg-emerald-500"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

function RoadmapSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { slug } = useParams()
  const { pathname } = useLocation()
  const { completed, cafeName } = useLearn()

  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((item) => isLessonDone(item.lesson, completed, cafeName)).length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="flex h-full flex-col bg-emerald-950/[0.015] dark:bg-emerald-950/15">
      {/* Header: brand + overall progress only (no coffee icon or warkop name) */}
      <div className="space-y-3 border-b p-4">
        <div className="flex items-center justify-between gap-2">
          <Link to="/learn" onClick={onNavigate} className="flex items-center gap-2 font-semibold tracking-tight">
            <img src={logo} alt="" width={24} height={24} className="size-6 rounded-md object-contain" />
            <span className="text-sm">Mim Belajar</span>
          </Link>
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            Roadmap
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
        </div>
      </div>

      {/* Roadmap-only scrollable list with max 2-line ellipsis */}
      <nav aria-label="Daftar materi roadmap" className="scrollbar-minimal flex-1 overflow-y-auto p-3">
        <Link
          to="/learn/roadmap"
          onClick={onNavigate}
          className={cn(
            "mb-4 flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
            pathname === "/learn/roadmap"
              ? "bg-emerald-700 text-white shadow-xs dark:bg-emerald-600"
              : "text-foreground/75 hover:bg-muted/70 hover:text-foreground",
          )}
        >
          <BookOpen className="size-4 shrink-0" aria-hidden="true" />
          <span>Semua Bab &amp; Materi</span>
        </Link>

        <div className="space-y-5">
          {ROADMAP.map((stage) => {
            const stageDone = stage.lessons.filter((l) => isLessonDone(l, completed, cafeName)).length

            return (
              <div key={stage.id} className="space-y-1.5">
                <div className="flex items-start justify-between gap-2 px-2">
                  <h3 className="line-clamp-2 text-[11px] font-semibold uppercase leading-snug tracking-wider text-foreground/65">
                    Bab {stage.number}: {stage.title}
                  </h3>
                  <span className="shrink-0 pt-0.5 text-[11px] font-medium tabular-nums text-foreground/65">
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
                            <span className="min-w-0 flex-1 line-clamp-2 leading-snug font-medium">{title}</span>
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
                          <span className="min-w-0 flex-1 line-clamp-2 leading-snug font-medium">{title}</span>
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

      {/* Bottom back to /learn dashboard */}
      <div className="border-t p-3">
        <Button variant="outline" className="min-h-10 w-full justify-start" asChild>
          <Link to="/learn" onClick={onNavigate}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Dashboard Belajar
          </Link>
        </Button>
      </div>
    </div>
  )
}

function HubTopbar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/learn" className="flex items-center gap-2 font-semibold tracking-tight">
            <img src={logo} alt="" width={24} height={24} className="size-6 rounded-md object-contain" />
            <span className="text-sm">Mim Belajar</span>
          </Link>

          <nav aria-label="Menu studio belajar" className="hidden items-center gap-1 md:flex">
            {HUB_NAV.map((item) => {
              const Icon = item.icon
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-emerald-700 text-white dark:bg-emerald-600"
                      : "text-foreground/75 hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden min-h-9 sm:inline-flex" asChild>
            <Link to="/app">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Buka Aplikasi
            </Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="min-h-10 md:hidden">
                <Menu className="size-4" aria-hidden="true" />
                Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-4">
              <SheetHeader>
                <SheetTitle className="text-left text-sm">Mim Belajar</SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col gap-1">
                {HUB_NAV.map((item) => {
                  const Icon = item.icon
                  const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-emerald-700 text-white dark:bg-emerald-600"
                          : "text-foreground/80 hover:bg-muted/70",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  )
                })}
                <div className="mt-4 border-t pt-4">
                  <Button variant="outline" className="min-h-11 w-full justify-start" asChild>
                    <Link to="/app" onClick={() => setMobileOpen(false)}>
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Buka Aplikasi (/app)
                    </Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

function LearnShellInner() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const { slug } = useParams()

  const isHubPage =
    pathname === "/learn" ||
    pathname === "/learn/akun" ||
    pathname === "/learn/jurnal" ||
    pathname === "/learn/laporan"

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  if (isHubPage) {
    return (
      <div className="min-h-svh bg-muted/20">
        <HubTopbar />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
          <Outlet />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-muted/20">
      <ReadingProgressBar active={Boolean(slug)} />

      {/* Desktop roadmap-only sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-background lg:block">
        <RoadmapSidebar />
      </aside>

      {/* Mobile top bar for roadmap/lesson */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:hidden">
        <Link to="/learn" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src={logo} alt="" width={24} height={24} className="size-6 rounded-md object-contain" />
          <span className="text-sm">Roadmap Belajar</span>
        </Link>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="min-h-10">
              <Menu className="size-4" aria-hidden="true" />
              Materi
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Daftar materi roadmap</SheetTitle>
            </SheetHeader>
            <RoadmapSidebar onNavigate={() => setMobileOpen(false)} />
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
