import type { JournalTableLine } from "@/data/roadmap"
import { formatMoney } from "@/lib/format"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface JournalTableViewProps {
  caption?: string
  note?: string
  lines: JournalTableLine[]
  showTotals?: boolean
}

function formatCellValue(value?: number | "xxx" | null) {
  if (value === "xxx") {
    return (
      <span className="inline-flex rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-medium tracking-wider text-muted-foreground">
        xxx
      </span>
    )
  }
  if (typeof value === "number" && value > 0) {
    return formatMoney(value)
  }
  return <span className="text-muted-foreground/60">-</span>
}

export function JournalTableView({ caption, note, lines, showTotals = true }: JournalTableViewProps) {
  const hasMaskedValues = lines.some((line) => line.debit === "xxx" || line.credit === "xxx")
  const totalDebit = lines.reduce((sum, line) => sum + (typeof line.debit === "number" ? line.debit : 0), 0)
  const totalCredit = lines.reduce((sum, line) => sum + (typeof line.credit === "number" ? line.credit : 0), 0)

  return (
    <div className="space-y-2">
      {caption ? <p className="text-sm font-medium text-muted-foreground">{caption}</p> : null}
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-[100px] hidden sm:table-cell">Kode</TableHead>
              <TableHead>Akun</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Kredit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line, index) => {
              const isCreditLine = line.credit !== null && line.credit !== undefined && line.credit !== 0
              return (
                <TableRow key={`${line.code ?? line.account}-${index}`}>
                  <TableCell className="hidden font-mono text-xs text-muted-foreground sm:table-cell">
                    {line.code ?? "-"}
                  </TableCell>
                  <TableCell className={isCreditLine ? "pl-7 font-medium" : "font-medium"}>
                    <span className="block">{line.account}</span>
                    {line.code ? (
                      <span className="font-mono text-[11px] text-muted-foreground sm:hidden">{line.code}</span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">
                    {formatCellValue(line.debit)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">
                    {formatCellValue(line.credit)}
                  </TableCell>
                </TableRow>
              )
            })}
            {note ? (
              <TableRow className="hover:bg-transparent">
                <TableCell className="hidden sm:table-cell" />
                <TableCell colSpan={3} className="pt-2 pb-3 text-xs italic text-muted-foreground">
                  {note}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
          {showTotals && !hasMaskedValues ? (
            <TableFooter>
              <TableRow>
                <TableCell className="hidden sm:table-cell" />
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums whitespace-nowrap">
                  {formatMoney(totalDebit)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums whitespace-nowrap">
                  {formatMoney(totalCredit)}
                </TableCell>
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>
    </div>
  )
}
