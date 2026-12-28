import { useState } from "react"
import { Link, NavLink, Outlet } from "react-router-dom"
import { BookOpen, ChartColumn, GraduationCap, LayoutDashboard, LogOut, Menu, NotebookPen, Settings } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { SiteFooter } from "@/components/SiteFooter"
import { OnboardingTutorial } from "@/components/OnboardingTutorial"

const NAV_ITEMS = [
  { to: "/ringkasan", label: "Ringkasan", icon: LayoutDashboard, end: false },
  { to: "/akun", label: "Akun", icon: BookOpen, end: false },
  { to: "/jurnal", label: "Jurnal", icon: NotebookPen, end: false },
  { to: "/belajar", label: "Belajar", icon: GraduationCap, end: false },
  { to: "/laporan", label: "Laporan", icon: ChartColumn, end: false },
  { to: "/pengaturan", label: "Pengaturan", icon: Settings, end: false },
]

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
    isActive
      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground"
  )
}

function Brand() {
  return (
    <Link to="/ringkasan" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BookOpen className="size-4" />
      </span>
      Buku Kas
    </Link>
  )
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Menu utama">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={navClass} onClick={onNavigate}>
          <item.icon className="size-4" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-svh bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <Brand />
        </div>
        <div className="flex-1 px-3">
          <NavList />
        </div>
        <div className="border-t px-3 py-3">
          <div className="truncate px-3 pb-1 text-sm font-medium">{user?.name}</div>
          <div className="truncate px-3 pb-2 text-xs text-muted-foreground">{user?.email}</div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => void signOut()}>
            <LogOut />
            Keluar
          </Button>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background px-4 lg:hidden">
          <Brand />
          <Button variant="ghost" size="icon" aria-label="Buka menu" onClick={() => setMenuOpen(true)}>
            <Menu />
          </Button>
        </header>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-72 gap-0 p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="px-5 py-5">
              <Brand />
            </div>
            <div className="flex-1 px-3">
              <NavList onNavigate={() => setMenuOpen(false)} />
            </div>
            <div className="border-t px-3 py-3">
              <div className="truncate px-3 pb-1 text-sm font-medium">{user?.name}</div>
              <div className="truncate px-3 pb-2 text-xs text-muted-foreground">{user?.email}</div>
              <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => void signOut()}>
                <LogOut />
                Keluar
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
          <SiteFooter compact />
        </main>
      </div>

      <OnboardingTutorial />
    </div>
  )
}
