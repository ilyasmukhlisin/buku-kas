import { CircleAlert, CircleCheck, Info } from "lucide-react"
import { cn } from "@/lib/utils"

type InlineAlertProps = {
  message: string
  variant?: "error" | "success" | "info"
  className?: string
}

export function InlineAlert({ message, variant = "error", className }: InlineAlertProps) {
  const Icon = variant === "success" ? CircleCheck : variant === "info" ? Info : CircleAlert

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2 text-sm",
        variant === "error" && "bg-destructive/10 text-destructive",
        variant === "success" && "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
        variant === "info" && "bg-muted text-muted-foreground",
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}
