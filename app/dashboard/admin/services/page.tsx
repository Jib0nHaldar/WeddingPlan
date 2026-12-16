import { AdminServicesTable } from "@/components/dashboard/admin/admin-services-table"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { getAdminServices } from "@/lib/admin-data"

export default async function AdminServicesPage() {
  const services = await getAdminServices()

  return (
    <DashboardPage
      title="Manage Services"
      description="Review and moderate vendor service listings."
    >
      <AdminServicesTable services={services} />
    </DashboardPage>
  )
}
