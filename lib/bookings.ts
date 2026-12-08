import { db } from "@/lib/mongo"
import {
  normalizeBookingStatus,
  type BookingStatus,
  type BookingSummary,
  type CustomerBooking,
} from "@/lib/booking-format"

type BookingDocument = {
  _id: unknown
  customerId?: string
  serviceTitle?: unknown
  vendorName?: unknown
  eventDate?: unknown
  status?: unknown
  createdAt?: unknown
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  return typeof value === "string" ? value : null
}

function normalizeBooking(document: BookingDocument): CustomerBooking {
  return {
    id: String(document._id),
    serviceTitle:
      typeof document.serviceTitle === "string"
        ? document.serviceTitle
        : "Wedding service",
    vendorName:
      typeof document.vendorName === "string"
        ? document.vendorName
        : "WeddingPlan vendor",
    eventDate: toIsoString(document.eventDate),
    status: normalizeBookingStatus(document.status),
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

/**
 * Returns the booking requests sent by a customer, newest first. The bookings
 * collection is populated by the booking request flow (service details page).
 */
export async function getCustomerBookings(customerId: string) {
  const documents = await db
    .collection<BookingDocument>("bookings")
    .find({ customerId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  return documents.map(normalizeBooking)
}

export function summarizeBookings(
  bookings: ReadonlyArray<{ status: BookingStatus }>
): BookingSummary {
  const summary: BookingSummary = {
    total: bookings.length,
    pending: 0,
    accepted: 0,
    declined: 0,
  }

  for (const booking of bookings) {
    summary[booking.status] += 1
  }

  return summary
}
