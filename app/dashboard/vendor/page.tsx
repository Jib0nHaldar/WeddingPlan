import { Sparkles } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorOverviewPage() {
  return (
    <DashboardPage
      title="Overview"
      description="A quick view of your services, bookings, and subscription."
    >
      <DashboardEmptyState
        icon={Sparkles}
        title="Your vendor workspace is ready"
        description="Publish your first service to start receiving booking requests."
      />
    </DashboardPage>
  )
}
