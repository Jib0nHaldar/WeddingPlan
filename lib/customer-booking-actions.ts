"use server"

import { ObjectId } from "mongodb"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { db } from "@/lib/mongo"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import type { BookingFormState } from "@/types/bookings"

export type { BookingFormState } from "@/types/bookings"

export async function createCustomerBookingRequest(
  _previousState: BookingFormState,
  formData: FormData
): Promise<BookingFormState> {
  const serviceId = String(formData.get("serviceId") ?? "")
  const eventDate = String(formData.get("eventDate") ?? "").trim()
  const eventLocation = String(formData.get("eventLocation") ?? "").trim()
  const customerMessage = String(formData.get("customerMessage") ?? "").trim()
  const callbackURL = `/services/${encodeURIComponent(serviceId)}`
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    const query = new URLSearchParams({ callbackURL })
    redirect(`/sign-in?${query.toString()}`)
  }

  if (await isUserBlocked(session.user.id)) {
    redirect("/account-blocked")
  }

  if (normalizeRole(session.user.role) !== "customer") {
    return {
      ok: false,
      message: "Only customer accounts can send booking requests.",
    }
  }

  if (!ObjectId.isValid(serviceId)) {
    return { ok: false, message: "This service could not be found." }
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) ||
    Number.isNaN(Date.parse(`${eventDate}T00:00:00.000Z`)) ||
    new Date(`${eventDate}T00:00:00.000Z`).toISOString().slice(0, 10) !==
      eventDate
  ) {
    return { ok: false, message: "Choose a valid event date." }
  }

  if (eventLocation.length < 2 || eventLocation.length > 100) {
    return {
      ok: false,
      message: "Enter an event location between 2 and 100 characters.",
    }
  }

  if (customerMessage.length > 1000) {
    return {
      ok: false,
      message: "Your message must be 1,000 characters or fewer.",
    }
  }

  const service = await db.collection("services").findOne({
    _id: new ObjectId(serviceId),
    status: "approved",
    active: { $ne: false },
  })

  if (!service) {
    return {
      ok: false,
      message: "This service is no longer available for booking.",
    }
  }

  const vendorId =
    typeof service.vendorId === "string"
      ? service.vendorId
      : service.vendorId instanceof ObjectId
        ? String(service.vendorId)
        : ""

  if (!vendorId) {
    return {
      ok: false,
      message: "We couldn't find the vendor for this service.",
    }
  }

  const vendor = ObjectId.isValid(vendorId)
    ? await db
        .collection("user")
        .findOne(
          { _id: new ObjectId(vendorId) },
          { projection: { name: 1, businessName: 1 } }
        )
    : null
  const vendorName =
    (typeof vendor?.businessName === "string" && vendor.businessName.trim()) ||
    (typeof service.vendorName === "string" && service.vendorName.trim()) ||
    (typeof vendor?.name === "string" && vendor.name.trim()) ||
    "Wedding professional"

  try {
    await db.collection("bookings").insertOne({
      customerId: session.user.id,
      customerName: session.user.name,
      customerEmail: session.user.email,
      vendorId,
      vendorName,
      serviceId: String(service._id),
      serviceTitle:
        typeof service.name === "string" ? service.name : "Wedding service",
      eventDate,
      eventLocation,
      customerMessage,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  } catch {
    return {
      ok: false,
      message: "We couldn't send your request. Please try again.",
    }
  }

  revalidatePath("/dashboard/customer/bookings")
  revalidatePath("/dashboard/vendor/bookings")
  revalidatePath("/dashboard/vendor")

  return {
    ok: true,
    message: "Your booking request has been sent to the vendor.",
  }
}
