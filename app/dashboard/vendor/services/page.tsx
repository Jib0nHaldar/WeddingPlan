import Link from "next/link"
import { Briefcase, CirclePlus, ImageOff, MapPin } from "lucide-react"

import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorServices, type VendorServiceStatus } from "@/lib/services"
import { cn } from "@/lib/utils"

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const statusLabels: Record<VendorServiceStatus, string> = {
  pending: "Pending review",
  approved: "Live",
  rejected: "Changes requested",
}

const statusStyles: Record<VendorServiceStatus, string> = {
  pending:
    "bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25",
  approved:
    "bg-emerald-100 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25",
  rejected:
    "bg-rose-100 text-rose-800 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25",
}

export default async function VendorServicesPage() {
  const user = await getSessionUser()
  const services = await getVendorServices(user.id)

  return (
    <DashboardPage
      title="My Services"
      description="Manage the wedding services you have submitted to WeddingPlan."
    >
      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
            <Briefcase className="size-5" />
          </span>
          <p className="mt-4 font-serif text-lg font-semibold text-foreground">
            No services yet
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
            Publish your first wedding service so couples can discover what you
            offer. Listings are reviewed before they go live.
          </p>
          <Button
            className="mt-5 h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/services/new" />}
          >
            <CirclePlus className="size-4" />
            Add your first service
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {services.length}{" "}
              {services.length === 1
                ? "service submitted"
                : "services submitted"}
            </p>
            <Button
              className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
              nativeButton={false}
              render={<Link href="/dashboard/vendor/services/new" />}
            >
              <CirclePlus className="size-4" />
              Add service
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <article
                key={service.id}
                className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs"
              >
                <div className="relative aspect-[4/3] bg-muted">
                  {service.images[0] ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.images[0]}
                        alt={service.name}
                        className="size-full object-cover"
                      />
                    </>
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageOff className="size-7" />
                    </div>
                  )}

                  <span
                    className={cn(
                      "absolute top-3 left-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                      statusStyles[service.status]
                    )}
                  >
                    {statusLabels[service.status]}
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-brand uppercase">
                    {service.categoryLabel}
                  </p>
                  <h2 className="mt-1 font-serif text-lg font-semibold text-foreground">
                    {service.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {service.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                    <p className="text-sm font-semibold text-foreground">
                      From {priceFormatter.format(service.price)}
                    </p>
                    <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">{service.location}</span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </DashboardPage>
  )
}
