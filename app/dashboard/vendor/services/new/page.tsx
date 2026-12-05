import { CirclePlus } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorAddServicePage() {
  return (
    <DashboardPage
      title="Add Service"
      description="Create a new listing so couples can discover what you offer."
    >
      <DashboardEmptyState
        icon={CirclePlus}
        title="Service form coming soon"
        description="The form for adding a new service will be available on this page."
      />
    </DashboardPage>
  )
}
