import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type StatTone = "brand" | "pending" | "accepted" | "declined"

const toneStyles: Record<StatTone, string> = {
  brand: "bg-brand-soft text-brand-soft-foreground",
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  accepted:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  declined: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
}

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: number
  icon: LucideIcon
  tone: StatTone
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-32 text-sm leading-5 text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            toneStyles[tone]
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-4 font-serif text-3xl font-semibold text-foreground tabular-nums">
        {value}
      </p>
    </div>
  )
}
