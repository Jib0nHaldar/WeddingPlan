import { LayoutDashboard } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function AdminOverviewPage() {
  return (
    <DashboardPage
      title="Overview"
      description="A quick view of activity across the WeddingPlan marketplace."
    >
      <DashboardEmptyState
        icon={LayoutDashboard}
        title="Platform activity will appear here"
        description="Users, services, and transactions will be summarized on this page."
      />
    </DashboardPage>
  )
}
