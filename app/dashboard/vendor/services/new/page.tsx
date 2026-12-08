import { AddServiceForm } from "@/components/dashboard/vendor/add-service-form"
import { DashboardPage } from "@/components/dashboard/dashboard-page"

export default function VendorAddServicePage() {
  return (
    <DashboardPage
      title="Add Wedding Service"
      description="Create a listing with the details couples need to compare and book your service."
    >
      <AddServiceForm />
    </DashboardPage>
  )
}
