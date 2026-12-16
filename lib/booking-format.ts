import type { BookingStatus } from "@/types/bookings"

export type {
  BookingStatus,
  BookingSummary,
  CustomerBooking,
} from "@/types/bookings"

export const bookingStatuses = [
  "pending",
  "accepted",
  "declined",
] as const satisfies ReadonlyArray<BookingStatus>

export const bookingStatusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
}

export function normalizeBookingStatus(value: unknown): BookingStatus {
  return value === "accepted" || value === "declined" ? value : "pending"
}

const eventDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

/**
 * Formats a stored booking date (ISO string or `YYYY-MM-DD`) for display.
 * Returns `null` when the value is missing or unparseable.
 */
export function formatEventDate(value: string | null) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return eventDateFormatter.format(date)
}
