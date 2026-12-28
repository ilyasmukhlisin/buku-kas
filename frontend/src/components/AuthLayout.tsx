import type { ReactNode } from "react"
import { BookOpen } from "lucide-react"

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="size-4" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Buku Kas</span>
        </div>
        <div className="rounded-xl bg-card p-6 text-card-foreground shadow-sm ring-1 ring-foreground/10">{children}</div>
      </div>
    </div>
  )
}
