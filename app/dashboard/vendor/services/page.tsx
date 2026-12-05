import { Briefcase } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorServicesPage() {
  return (
    <DashboardPage
      title="My Services"
      description="Manage the services you offer to couples on WeddingPlan."
    >
      <DashboardEmptyState
        icon={Briefcase}
        title="No services yet"
        description="Services you publish will appear here so you can edit or remove them."
      />
    </DashboardPage>
  )
}
