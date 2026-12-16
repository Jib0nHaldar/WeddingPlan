import Link from "next/link"
import {
  Briefcase,
  CalendarCheck,
  CircleCheckBig,
  Clock3,
  CreditCard,
  Crown,
  Infinity as InfinityIcon,
  Sparkles,
} from "lucide-react"

import { DashboardStatCard } from "@/components/dashboard/stat-card"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorBookings, summarizeBookings } from "@/lib/bookings"
import { getVendorServices } from "@/lib/services"
import { cn } from "@/lib/utils"
import {
  activeServiceLimit,
  normalizeVendorPlan,
  vendorPlanLabel,
} from "@/lib/vendor-plan"

export default async function VendorOverviewPage() {
  const user = await getSessionUser()
  const [services, bookings] = await Promise.all([
    getVendorServices(user.id),
    getVendorBookings(user.id),
  ])
  const plan = normalizeVendorPlan(user.vendorPlan)
  const summary = summarizeBookings(bookings)
  const activeCount = services.filter((service) => service.active).length
  const limit = activeServiceLimit(plan)
  const isPremium = plan === "premium"
  const usagePercent =
    limit === null
      ? 100
      : Math.min(100, Math.round((activeCount / limit) * 100))

  return (
    <DashboardPage
      title="Overview"
      description="A quick view of your services, booking requests, and subscription."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total services"
          value={services.length}
          icon={Briefcase}
          tone="brand"
        />
        <DashboardStatCard
          label="Active services"
          value={activeCount}
          icon={CircleCheckBig}
          tone="accepted"
        />
        <DashboardStatCard
          label="Pending booking requests"
          value={summary.pending}
          icon={Clock3}
          tone="pending"
        />
        <DashboardStatCard
          label="Accepted bookings"
          value={summary.accepted}
          icon={CalendarCheck}
          tone="accepted"
        />
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                isPremium
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                  : "bg-brand-soft text-brand-soft-foreground"
              )}
            >
              {isPremium ? (
                <Crown className="size-5" />
              ) : (
                <CreditCard className="size-5" />
              )}
            </span>

            <div>
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Current subscription plan
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="font-serif text-2xl font-semibold text-foreground">
                  {vendorPlanLabel(plan)}
                </p>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                    isPremium
                      ? "bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25"
                      : "bg-brand-soft text-brand-soft-foreground ring-brand/20"
                  )}
                >
                  {isPremium ? <Crown className="size-3" /> : null}
                  {isPremium ? "Premium" : "Free"}
                </span>
              </div>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                {isPremium
                  ? "You have unlimited active services and a premium badge on your vendor profile."
                  : "Your Free Plan includes up to 3 active services, the basic dashboard, and booking management."}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            className="h-9 shrink-0 rounded-full px-4"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            {isPremium ? "View plan" : "Upgrade plan"}
          </Button>
        </div>

        <div className="border-t border-border/70 bg-muted/20 px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 text-xs">
            <p className="flex items-center gap-2 text-muted-foreground">
              {limit === null ? (
                <InfinityIcon className="size-4 shrink-0 text-brand" />
              ) : (
                <Sparkles className="size-4 shrink-0 text-brand" />
              )}
              Active service usage
            </p>
            <p className="font-medium text-foreground tabular-nums">
              {activeCount}
              {limit === null ? " · Unlimited" : ` / ${limit}`}
            </p>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-border/70">
            <div
              className={cn(
                "h-full rounded-full transition-[width]",
                limit !== null && activeCount >= limit
                  ? "bg-amber-500"
                  : "bg-brand"
              )}
              style={{ width: `${limit === null ? 100 : usagePercent}%` }}
            />
          </div>

          {limit !== null && activeCount >= limit ? (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
              You have reached the Free Plan limit. Deactivate a service or
              upgrade to Premium to add another.
            </p>
          ) : null}
        </div>
      </section>
    </DashboardPage>
  )
}
