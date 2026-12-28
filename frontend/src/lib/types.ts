export type User = {
  id: number
  name: string
  email: string
  education_mode?: boolean
  onboarding_completed?: boolean
}

export type LessonProgressData = {
  completed: string[]
}

export type NormalSide = "debit" | "credit"

export type AccountTypeMeta = {
  value: string
  label: string
  report: string
  report_key: string
  category: string
  normal: NormalSide
}

export type Account = {
  id: number
  code: string
  name: string
  type: string
  type_label: string
  category: string
  report: string
  normal: NormalSide
  total_debit: number
  total_credit: number
}

export type JournalLine = {
  id: number
  account_id: number
  account: { id: number; code: string; name: string } | null
  debit: number
  credit: number
}

export type JournalEntry = {
  id: number
  number: string
  date: string
  reference: string | null
  description: string | null
  question: string | null
  lesson_slug?: string | null
  total_debit: number
  total_credit: number
  lines: JournalLine[]
  created_at?: string
  updated_at?: string
}

export type RecentEntry = {
  id: number
  number: string
  date: string
  reference: string | null
  description: string | null
  total: number
  lines: {
    id: number
    account_code: string | null
    account_name: string | null
    debit: number
    credit: number
  }[]
}

export type DashboardData = {
  as_of: string
  month_start: string
  month_end: string
  cash_bank: number
  total_assets: number
  receivable: number
  payable: number
  income_month: number
  expense_month: number
  net_profit_month: number
  entry_count: number
  account_count: number
  recent_entries: RecentEntry[]
}

export type ReportRow = {
  account_id: number
  code: string
  name: string
  type: string
  amount: number
}

export type ReportGroup = {
  label: string
  rows: ReportRow[]
  total: number
}

export type ReportSection = {
  groups: ReportGroup[]
  total: number
}

export type BalanceSheetReport = {
  as_of: string
  assets: ReportSection
  liabilities: ReportSection
  equity: ReportSection & {
    earnings: { label: string; amount: number }
  }
  total_assets: number
  total_liabilities_and_equity: number
  balanced: boolean
  difference: number
}

export type ProfitLossReport = {
  from: string | null
  to: string | null
  income: ReportSection
  expenses: ReportSection
  net_profit: number
}

export type TrialBalanceRow = {
  account_id: number
  code: string
  name: string
  type: string
  type_label: string
  category: string
  report: string
  debit_total: number
  credit_total: number
  debit_balance: number
  credit_balance: number
}

export type TrialBalanceReport = {
  from: string | null
  to: string | null
  rows: TrialBalanceRow[]
  total_debit: number
  total_credit: number
  total_debit_balance: number
  total_credit_balance: number
}

export type GeneralLedgerReport = {
  account: {
    id: number
    code: string
    name: string
    type: string
    type_label: string
    category: string
  }
  from: string | null
  to: string | null
  opening_balance: number
  closing_balance: number
  rows: {
    id: number
    entry_id: number
    number: string
    date: string
    reference: string | null
    description: string | null
    debit: number
    credit: number
    balance: number
  }[]
}
