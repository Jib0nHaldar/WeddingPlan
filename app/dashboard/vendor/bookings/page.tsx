import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { VendorBookingRequests } from "@/components/dashboard/vendor/vendor-booking-requests"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorBookings } from "@/lib/bookings"

export default async function VendorBookingsPage() {
  const user = await getSessionUser()
  const bookings = await getVendorBookings(user.id)

  return (
    <DashboardPage
      title="Booking Requests"
      description="Review and respond to booking requests from customers. Only pending requests can be accepted or rejected."
    >
      <VendorBookingRequests bookings={bookings} />
    </DashboardPage>
  )
}
