import type { LucideIcon } from "lucide-react"

type DashboardPageProps = {
  title: string
  description: string
  children?: React.ReactNode
}

export function DashboardPage({
  title,
  description,
  children,
}: DashboardPageProps) {
  return (
    <div>
      <div className="border-b border-border/70 pb-6">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>

      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  )
}

type DashboardEmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
}

export function DashboardEmptyState({
  icon: Icon,
  title,
  description,
}: DashboardEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
      <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-serif text-lg font-semibold text-foreground">
        {title}
      </p>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  )
}
