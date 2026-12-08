import { CustomerBookingsList } from "@/components/dashboard/customer/bookings-list"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { getSessionUser } from "@/lib/auth-guard"
import { getCustomerBookings, summarizeBookings } from "@/lib/bookings"

export default async function CustomerBookingsPage() {
  const user = await getSessionUser()
  const bookings = await getCustomerBookings(user.id)
  const summary = summarizeBookings(bookings)

  return (
    <DashboardPage
      title="My Bookings"
      description="Every booking request you have sent, with the vendor's latest response."
    >
      <CustomerBookingsList bookings={bookings} summary={summary} />
    </DashboardPage>
  )
}
