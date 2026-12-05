import { Sparkles } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function CustomerOverviewPage() {
  return (
    <DashboardPage
      title="Overview"
      description="A quick view of your wedding planning activity."
    >
      <DashboardEmptyState
        icon={Sparkles}
        title="Nothing to show yet"
        description="Your bookings and saved services will appear here once you start planning."
      />
    </DashboardPage>
  )
}
