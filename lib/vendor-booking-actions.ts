"use server"

import { ObjectId } from "mongodb"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { db } from "@/lib/mongo"
import { normalizeRole } from "@/lib/roles"
import { getVendorServiceIdValues } from "@/lib/services"
import { isUserBlocked } from "@/lib/user-status"
import type { ActionResult } from "@/types/common"

type BookingDecision = "accepted" | "declined"
type RespondResult = ActionResult

/**
 * Accepts or declines a pending request. The update is guarded by both the
 * pending status and vendor ownership, so a processed request cannot be changed
 * and one vendor cannot act on another vendor's request.
 */
export async function respondToBookingRequestAction({
  bookingId,
  decision,
}: {
  bookingId: string
  decision: BookingDecision
}): Promise<RespondResult> {
  if (decision !== "accepted" && decision !== "declined") {
    return { ok: false, error: "Choose to accept or reject the request." }
  }

  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return { ok: false, error: "Your session expired. Please sign in again." }
  }

  if (await isUserBlocked(session.user.id)) {
    return { ok: false, error: "This account is blocked." }
  }

  if (normalizeRole(session.user.role) !== "vendor") {
    return {
      ok: false,
      error: "Only vendor accounts can respond to booking requests.",
    }
  }

  if (!ObjectId.isValid(bookingId)) {
    return { ok: false, error: "That booking request could not be found." }
  }

  const serviceIds = await getVendorServiceIdValues(session.user.id)
  const ownership =
    serviceIds.length > 0
      ? {
          $or: [
            { vendorId: session.user.id },
            { serviceId: { $in: serviceIds } },
          ],
        }
      : { vendorId: session.user.id }

  try {
    const result = await db.collection("bookings").updateOne(
      {
        $and: [
          { _id: new ObjectId(bookingId) },
          { status: "pending" },
          ownership,
        ],
      },
      {
        $set: {
          status: decision,
          vendorId: session.user.id,
          respondedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return {
        ok: false,
        error:
          "This request is no longer pending, or it doesn't belong to your account.",
      }
    }

    revalidatePath("/dashboard/vendor")
    revalidatePath("/dashboard/vendor/bookings")

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't update that request. Please try again.",
    }
  }
}
