import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { ServiceForm } from "@/components/dashboard/vendor/service-form"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorServices } from "@/lib/services"
import { normalizeVendorPlan } from "@/lib/vendor-plan"

export default async function VendorAddServicePage() {
  const user = await getSessionUser()
  const services = await getVendorServices(user.id)
  const plan = normalizeVendorPlan(user.vendorPlan)
  const activeCount = services.filter((service) => service.active).length

  return (
    <DashboardPage
      title="Add Wedding Service"
      description="Create a listing with the details couples need to compare and book your service."
    >
      <ServiceForm mode="create" plan={plan} activeCount={activeCount} />
    </DashboardPage>
  )
}
