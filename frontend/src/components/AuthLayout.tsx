import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import logo from "@/assets/logo.png"
import { SITE_NAME } from "@/lib/site"

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 whitespace-nowrap">
          <img src={logo} alt="" className="size-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>
        <div className="rounded-xl bg-card p-6 text-card-foreground shadow-sm ring-1 ring-foreground/10">{children}</div>
      </div>
    </div>
  )
}
