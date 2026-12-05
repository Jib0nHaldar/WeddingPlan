import { CreditCard } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorSubscriptionPage() {
  return (
    <DashboardPage
      title="Subscription"
      description="Manage your vendor plan and billing details."
    >
      <DashboardEmptyState
        icon={CreditCard}
        title="No active subscription"
        description="Your current plan and billing information will appear here."
      />
    </DashboardPage>
  )
}
