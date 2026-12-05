import { ClipboardList } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorBookingsPage() {
  return (
    <DashboardPage
      title="Booking Requests"
      description="Review and respond to booking requests from customers."
    >
      <DashboardEmptyState
        icon={ClipboardList}
        title="No booking requests yet"
        description="Requests from customers will appear here for you to review."
      />
    </DashboardPage>
  )
}
