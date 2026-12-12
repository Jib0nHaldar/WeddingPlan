import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { VendorSubscriptionPlans } from "@/components/dashboard/vendor/vendor-subscription-plans"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorServices } from "@/lib/services"
import { normalizeVendorPlan } from "@/lib/vendor-plan"

export default async function VendorSubscriptionPage() {
  const user = await getSessionUser()
  const services = await getVendorServices(user.id)
  const plan = normalizeVendorPlan(user.vendorPlan)
  const activeCount = services.filter((service) => service.active).length

  return (
    <DashboardPage
      title="Subscription"
      description="Manage your vendor plan and unlock more listings for your business."
    >
      <VendorSubscriptionPlans plan={plan} activeCount={activeCount} />
    </DashboardPage>
  )
}
