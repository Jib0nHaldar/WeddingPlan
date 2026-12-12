import Link from "next/link"
import { Briefcase, CirclePlus } from "lucide-react"

import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { VendorServicesList } from "@/components/dashboard/vendor/vendor-services-list"
import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorServices } from "@/lib/services"
import { normalizeVendorPlan } from "@/lib/vendor-plan"

export default async function VendorServicesPage() {
  const user = await getSessionUser()
  const services = await getVendorServices(user.id)
  const plan = normalizeVendorPlan(user.vendorPlan)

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
        <VendorServicesList services={services} plan={plan} />
      )}
    </DashboardPage>
  )
}
