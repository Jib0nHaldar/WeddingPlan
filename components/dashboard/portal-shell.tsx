"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { dashboardNav } from "@/lib/dashboard-nav"
import type { AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

type PortalShellProps = {
  role: AppRole
  children: React.ReactNode
}

export function PortalShell({ role, children }: PortalShellProps) {
  const pathname = usePathname()
  const nav = dashboardNav[role]

  return (
    <div className="min-h-[calc(100svh-4rem)] bg-muted/30 sm:min-h-[calc(100svh-4.5rem)]">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-8 lg:py-10">
        <aside className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Workspace
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-foreground">
            {nav.portalTitle}
          </p>

          <div aria-hidden className="mt-4 h-px bg-border" />

          <nav
            aria-label={`${nav.portalTitle} navigation`}
            className="mt-4 grid gap-1"
          >
            {nav.items.map((item) => {
              const active = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "bg-brand text-brand-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}
