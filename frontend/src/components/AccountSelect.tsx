import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Account } from "@/lib/types"

type AccountSelectProps = {
  accounts: Account[]
  value: string
  onChange: (value: string) => void
  id?: string
  disabled?: boolean
  className?: string
  invalid?: boolean
}

export function AccountSelect({ accounts, value, onChange, id, disabled, className, invalid }: AccountSelectProps) {
  const groups = new Map<string, Account[]>()
  for (const account of accounts) {
    const key = `${account.report} · ${account.category}`
    const list = groups.get(key) ?? []
    list.push(account)
    groups.set(key, list)
  }

  return (
    <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger
        id={id}
        className={className ?? "w-full"}
        aria-label={id ? undefined : "Pilih akun"}
        aria-invalid={invalid || undefined}
      >
        <SelectValue placeholder="Pilih akun" />
      </SelectTrigger>
      <SelectContent>
        {[...groups.entries()].map(([label, items]) => (
          <SelectGroup key={label}>
            <SelectLabel>{label}</SelectLabel>
            {items.map((account) => (
              <SelectItem key={account.id} value={String(account.id)}>
                <span className="tabular-nums text-muted-foreground">{account.code}</span>
                <span>{account.name}</span>
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
