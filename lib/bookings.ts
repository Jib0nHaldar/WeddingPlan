import { ObjectId } from "mongodb"

import { db } from "@/lib/mongo"
import {
  normalizeBookingStatus,
  type BookingStatus,
  type BookingSummary,
  type CustomerBooking,
} from "@/lib/booking-format"
import { getVendorServiceIdValues } from "@/lib/services"

type BookingDocument = {
  _id: unknown
  customerId?: string
  customerName?: unknown
  customerEmail?: unknown
  customerPhone?: unknown
  vendorId?: unknown
  vendorName?: unknown
  serviceId?: unknown
  serviceTitle?: unknown
  serviceName?: unknown
  eventDate?: unknown
  eventLocation?: unknown
  location?: unknown
  customerMessage?: unknown
  message?: unknown
  status?: unknown
  createdAt?: unknown
}

type CustomerDocument = {
  _id: ObjectId
  name?: unknown
  email?: unknown
  phone?: unknown
}

export type VendorBooking = {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  serviceTitle: string
  eventDate: string | null
  eventLocation: string
  message: string
  status: BookingStatus
  createdAt: string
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

function normalizeBooking(document: BookingDocument): CustomerBooking {
  return {
    id: String(document._id),
    serviceTitle:
      firstString(document.serviceTitle, document.serviceName) ??
      "Wedding service",
    vendorName:
      typeof document.vendorName === "string"
        ? document.vendorName
        : "WeddingPlan vendor",
    eventDate: toIsoString(document.eventDate),
    status: normalizeBookingStatus(document.status),
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

function normalizeVendorBooking(
  document: BookingDocument,
  customer?: CustomerDocument
): VendorBooking {
  return {
    id: String(document._id),
    customerName:
      firstString(document.customerName, customer?.name) ?? "Customer",
    customerEmail: firstString(document.customerEmail, customer?.email) ?? "",
    customerPhone: firstString(document.customerPhone, customer?.phone) ?? "",
    serviceTitle:
      firstString(document.serviceTitle, document.serviceName) ??
      "Wedding service",
    eventDate: toIsoString(document.eventDate),
    eventLocation:
      firstString(document.eventLocation, document.location) ?? "",
    message: firstString(document.customerMessage, document.message) ?? "",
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

/**
 * Returns requests addressed to a vendor. A request is linked either by
 * `vendorId` or by a `serviceId` that belongs to the vendor, so both new and
 * service-linked bookings show up.
 */
export async function getVendorBookings(vendorId: string) {
  const serviceIds = await getVendorServiceIdValues(vendorId)
  const ownership =
    serviceIds.length > 0
      ? { $or: [{ vendorId }, { serviceId: { $in: serviceIds } }] }
      : { vendorId }

  const documents = await db
    .collection<BookingDocument>("bookings")
    .find(ownership)
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  const customerIds = Array.from(
    new Set(
      documents
        .map((document) => document.customerId)
        .filter((id): id is string => typeof id === "string")
    )
  )
  const customerObjectIds = customerIds
    .map((id) => (ObjectId.isValid(id) ? new ObjectId(id) : null))
    .filter((id): id is ObjectId => id !== null)

  const customers =
    customerObjectIds.length > 0
      ? await db
          .collection<CustomerDocument>("user")
          .find({ _id: { $in: customerObjectIds } })
          .project<CustomerDocument>({ name: 1, email: 1, phone: 1 })
          .toArray()
      : []

  const customersById = new Map(
    customers.map((customer) => [String(customer._id), customer])
  )

  return documents.map((document) =>
    normalizeVendorBooking(
      document,
      document.customerId ? customersById.get(document.customerId) : undefined
    )
  )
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
