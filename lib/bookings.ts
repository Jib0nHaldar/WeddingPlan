import { serverApiFetch } from "@/lib/api/server"
import { normalizeBookingStatus } from "@/lib/booking-format"
import type {
  BookingStatus,
  BookingSummary,
  CustomerBooking,
  VendorBooking,
} from "@/types/bookings"

export type { VendorBooking } from "@/types/bookings"

type ApiBooking = {
  _id?: unknown
  id?: unknown
  serviceId?: unknown
  serviceTitle?: unknown
  serviceName?: unknown
  serviceImage?: unknown
  serviceLocation?: unknown
  vendorName?: unknown
  customerId?: unknown
  customerName?: unknown
  customerEmail?: unknown
  customerPhone?: unknown
  eventDate?: unknown
  eventLocation?: unknown
  location?: unknown
  message?: unknown
  customerMessage?: unknown
  status?: unknown
  createdAt?: unknown
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  return typeof value === "string" ? value : null
}

function firstString(...values: unknown[]) {
  return values.find(
    (value): value is string => typeof value === "string" && value.trim() !== ""
  )
}

function normalizeCustomerBooking(document: ApiBooking): CustomerBooking {
  return {
    id: String(document._id ?? document.id ?? ""),
    serviceId:
      typeof document.serviceId === "string" ? document.serviceId : null,
    serviceTitle:
      firstString(document.serviceTitle, document.serviceName) ??
      "Wedding service",
    serviceImage:
      typeof document.serviceImage === "string" &&
      document.serviceImage.trim() !== ""
        ? document.serviceImage
        : null,
    vendorName:
      firstString(document.vendorName) ?? "WedPlan vendor",
    eventDate: toIsoString(document.eventDate),
    eventLocation:
      firstString(
        document.eventLocation,
        document.serviceLocation,
        document.location
      ) ?? "",
    message: firstString(document.message, document.customerMessage) ?? "",
    status: normalizeBookingStatus(document.status),
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

function normalizeVendorBooking(document: ApiBooking): VendorBooking {
  return {
    id: String(document._id ?? document.id ?? ""),
    customerName: firstString(document.customerName) ?? "Customer",
    customerEmail: firstString(document.customerEmail) ?? "",
    customerPhone: firstString(document.customerPhone) ?? "",
    serviceTitle:
      firstString(document.serviceTitle, document.serviceName) ??
      "Wedding service",
    eventDate: toIsoString(document.eventDate),
    eventLocation:
      firstString(document.eventLocation, document.location) ?? "",
    message: firstString(document.message, document.customerMessage) ?? "",
    status: normalizeBookingStatus(document.status),
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

/**
 * Returns the booking requests sent by the signed-in customer, newest first.
 * The Express API scopes results to the authenticated user.
 */
export async function getCustomerBookings(_customerId?: string) {
  void _customerId
  const bookings = await serverApiFetch<ApiBooking[]>("/bookings")
  return bookings.map(normalizeCustomerBooking)
}

/**
 * Returns requests addressed to the signed-in vendor. The Express API scopes
 * results to services owned by the authenticated vendor.
 */
export async function getVendorBookings(_vendorId?: string) {
  void _vendorId
  const bookings = await serverApiFetch<ApiBooking[]>("/bookings")
  return bookings.map(normalizeVendorBooking)
}

export function summarizeBookings(
  bookings: ReadonlyArray<{ status: BookingStatus }>
): BookingSummary {
  const summary: BookingSummary = {
    total: bookings.length,
    pending: 0,
    accepted: 0,
    rejected: 0,
    cancelled: 0,
  }

  for (const booking of bookings) {
    summary[booking.status] += 1
  }

  return summary
}
