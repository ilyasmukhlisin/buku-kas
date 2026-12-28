const money = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

const longDateFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

const monthFormat = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
})

export function formatMoney(value: number | string | null | undefined): string {
  return money.format(toNumber(value))
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "-"
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(date.getTime())) return "-"
  return dateFormat.format(date)
}

export function formatLongDate(iso: string | null | undefined): string {
  if (!iso) return "-"
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  if (Number.isNaN(date.getTime())) return "-"
  return longDateFormat.format(date)
}

export function formatMonth(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  return monthFormat.format(date)
}

export function toNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0
  const parsed = Number.parseFloat(String(value ?? "").replace(",", "."))
  return Number.isFinite(parsed) ? parsed : 0
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function startOfMonthISO(): string {
  const now = new Date()
  return toISODate(new Date(now.getFullYear(), now.getMonth(), 1))
}

export function startOfYearISO(): string {
  return `${new Date().getFullYear()}-01-01`
}
