import { CalendarCheck } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function CustomerBookingsPage() {
  return (
    <DashboardPage
      title="My Bookings"
      description="View all your submitted booking requests and cancel pending inquiries if plans change."
    >
      <DashboardEmptyState
        icon={CalendarCheck}
        title="No booking requests yet"
        description="When you send a booking request to a vendor, it will show up here."
      />
    </DashboardPage>
  )
}
