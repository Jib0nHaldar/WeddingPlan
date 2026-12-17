import type { BookingStatus } from "@/types/bookings"

export type {
  BookingStatus,
  BookingSummary,
  CustomerBooking,
} from "@/types/bookings"

export const bookingStatuses = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
] as const satisfies ReadonlyArray<BookingStatus>

export const bookingStatusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

export function normalizeBookingStatus(value: unknown): BookingStatus {
  const status = String(value ?? "").toLowerCase()

  if (status === "accepted") return "accepted"
  if (status === "rejected" || status === "declined") return "rejected"
  if (status === "cancelled" || status === "canceled") return "cancelled"

  return "pending"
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
