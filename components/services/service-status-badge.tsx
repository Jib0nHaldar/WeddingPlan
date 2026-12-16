import type { VendorServiceStatus } from "@/types/services"
import { cn } from "@/lib/utils"

const labels: Record<VendorServiceStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const styles = {
  soft: {
    pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    rejected: "bg-destructive/10 text-destructive",
  },
  outlined: {
    pending:
      "bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25",
    approved:
      "bg-emerald-100 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25",
    rejected:
      "bg-rose-100 text-rose-800 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25",
  },
} as const

export function ServiceStatusBadge({
  status,
  variant = "soft",
  className,
}: {
  status: VendorServiceStatus
  variant?: keyof typeof styles
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium",
        variant === "outlined" ? "ring-1 ring-inset" : "",
        styles[variant][status],
        className
      )}
    >
      {labels[status]}
    </span>
  )
}
