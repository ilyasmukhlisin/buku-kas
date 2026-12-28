import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { AppShell } from "@/components/AppShell"
import { LearnShell } from "@/components/LearnShell"
import { LoginPage } from "@/pages/Login"
import { RegisterPage } from "@/pages/Register"
import { DashboardPage } from "@/pages/Dashboard"
import { AccountsPage } from "@/pages/Accounts"
import { JournalListPage } from "@/pages/JournalList"
import { JournalFormRoute } from "@/pages/JournalForm"
import { ReportsPage } from "@/pages/Reports"
import { SettingsPage } from "@/pages/Settings"
import { RoadmapPage } from "@/pages/Roadmap"
import { LessonPage } from "@/pages/Lesson"
import { LandingPage } from "@/pages/Landing"
import { LearnDashboardPage } from "@/pages/learn/LearnDashboard"
import { LearnAccountsPage } from "@/pages/learn/LearnAccounts"
import { LearnJournalPage } from "@/pages/learn/LearnJournal"
import { LearnReportsPage } from "@/pages/learn/LearnReports"

function FullScreenLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
      <span className="sr-only">Memuat</span>
    </div>
  )
}

function RequireAuth() {
  const { user, ready } = useAuth()
  if (!ready) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

function GuestOnly() {
  const { user, ready } = useAuth()
  if (!ready) return <FullScreenLoader />
  if (user) return <Navigate to="/app" replace />
  return <Outlet />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<GuestOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/app" element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="akun" element={<AccountsPage />} />
              <Route path="jurnal" element={<JournalListPage />} />
              <Route path="jurnal/baru" element={<JournalFormRoute />} />
              <Route path="jurnal/:id/ubah" element={<JournalFormRoute />} />
              <Route path="laporan" element={<ReportsPage />} />
              <Route path="pengaturan" element={<SettingsPage />} />
            </Route>

            <Route path="/learn" element={<LearnShell />}>
              <Route index element={<RoadmapPage />} />
              <Route path="ringkasan" element={<LearnDashboardPage />} />
              <Route path="akun" element={<LearnAccountsPage />} />
              <Route path="jurnal" element={<LearnJournalPage />} />
              <Route path="laporan" element={<LearnReportsPage />} />
              <Route path=":slug" element={<LessonPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster theme="light" position="bottom-right" />
      </AuthProvider>
    </BrowserRouter>
  )
}
