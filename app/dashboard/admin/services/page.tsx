import { LayoutGrid } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function AdminServicesPage() {
  return (
    <DashboardPage
      title="Manage Services"
      description="Review and moderate vendor service listings."
    >
      <DashboardEmptyState
        icon={LayoutGrid}
        title="No services to review yet"
        description="Vendor services will be listed here for review."
      />
    </DashboardPage>
  )
}
