import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge"
import { formatEventDate } from "@/lib/booking-format"
import type { CustomerBooking } from "@/types/bookings"
import { cn } from "@/lib/utils"

export function BookingRow({
  booking,
  className,
}: {
  booking: CustomerBooking
  className?: string
}) {
  const eventDate = formatEventDate(booking.eventDate)

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
        className
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {booking.serviceTitle}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {eventDate ? `Event date: ${eventDate} · ` : null}
          {booking.vendorName}
        </p>
      </div>
      <BookingStatusBadge status={booking.status} />
    </div>
  )
}
