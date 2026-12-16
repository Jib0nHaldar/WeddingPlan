import type { LucideIcon } from "lucide-react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"

export type FilterOption = {
  value: string
  label: string
}

export function SearchField({
  label,
  value,
  onValueChange,
  placeholder,
  icon: Icon = Search,
  inputClassName = "h-9 rounded-xl pl-9",
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  icon?: LucideIcon
  inputClassName?: string
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-medium">{label}</span>
      <span className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
          className={inputClassName}
          type="search"
        />
      </span>
    </label>
  )
}

export function FilterSelect({
  label,
  value,
  onValueChange,
  options,
  selectClassName = "h-9",
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly FilterOption[]
  selectClassName?: string
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-medium">{label}</span>
      <select
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={`${selectClassName} w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
