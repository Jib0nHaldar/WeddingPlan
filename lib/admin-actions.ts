"use server"

import { ObjectId } from "mongodb"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { db } from "@/lib/mongo"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import type { VendorServiceStatus } from "@/types/services"
import type { ActionResult } from "@/types/common"

type AdminActionResult = ActionResult

async function getAdminActionUser(): Promise<
  { ok: true; userId: string } | { ok: false; error: string }
> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return { ok: false, error: "Your session expired. Please sign in again." }
  }

  if (await isUserBlocked(session.user.id)) {
    return { ok: false, error: "This account is blocked." }
  }

  if (normalizeRole(session.user.role) !== "admin") {
    return { ok: false, error: "Only admins can manage platform records." }
  }

  return { ok: true, userId: session.user.id }
}

function revalidateAdminPages() {
  revalidatePath("/dashboard/admin")
  revalidatePath("/dashboard/admin/users")
  revalidatePath("/dashboard/admin/services")
  revalidatePath("/dashboard/vendor")
  revalidatePath("/dashboard/vendor/services")
  revalidatePath("/")
  revalidatePath("/services")
}

export async function setAdminUserBlockedAction({
  userId,
  blocked,
}: {
  userId: string
  blocked: boolean
}): Promise<AdminActionResult> {
  const admin = await getAdminActionUser()

  if (!admin.ok) return admin
  if (!ObjectId.isValid(userId)) {
    return { ok: false, error: "That user could not be found." }
  }
  if (userId === admin.userId) {
    return { ok: false, error: "You cannot block your own admin account." }
  }

  const objectId = new ObjectId(userId)
  const user = await db
    .collection("user")
    .findOne({ _id: objectId }, { projection: { role: 1 } })

  if (!user) {
    return { ok: false, error: "That user could not be found." }
  }
  if (user.role === "admin") {
    return { ok: false, error: "Admin accounts cannot be blocked here." }
  }

  const updated = await db.collection("user").updateOne(
    { _id: objectId, role: { $ne: "admin" } },
    blocked
      ? {
          $set: { blocked: true, blockedAt: new Date(), updatedAt: new Date() },
        }
      : {
          $set: { blocked: false, updatedAt: new Date() },
          $unset: { blockedAt: "" },
        }
  )

  if (updated.matchedCount === 0) {
    return { ok: false, error: "That user could not be updated." }
  }

  if (blocked) {
    await db.collection("session").deleteMany({
      userId: { $in: [objectId, userId] },
    })
  }

  revalidateAdminPages()
  return { ok: true }
}

export async function setAdminServiceStatusAction({
  serviceId,
  status,
}: {
  serviceId: string
  status: VendorServiceStatus
}): Promise<AdminActionResult> {
  const admin = await getAdminActionUser()

  if (!admin.ok) return admin
  if (!ObjectId.isValid(serviceId)) {
    return { ok: false, error: "That service could not be found." }
  }
  if (status !== "pending" && status !== "approved" && status !== "rejected") {
    return { ok: false, error: "Choose a valid service status." }
  }

  const result = await db
    .collection("services")
    .updateOne(
      { _id: new ObjectId(serviceId) },
      { $set: { status, updatedAt: new Date() } }
    )

  if (result.matchedCount === 0) {
    return { ok: false, error: "That service could not be found." }
  }

  revalidateAdminPages()
  return { ok: true }
}

export async function setAdminServiceActiveAction({
  serviceId,
  active,
}: {
  serviceId: string
  active: boolean
}): Promise<AdminActionResult> {
  const admin = await getAdminActionUser()

  if (!admin.ok) return admin
  if (!ObjectId.isValid(serviceId)) {
    return { ok: false, error: "That service could not be found." }
  }

  const result = await db
    .collection("services")
    .updateOne(
      { _id: new ObjectId(serviceId), status: "approved" },
      { $set: { active, updatedAt: new Date() } }
    )

  if (result.matchedCount === 0) {
    return {
      ok: false,
      error: "Only approved services can be activated or deactivated.",
    }
  }

  revalidateAdminPages()
  return { ok: true }
}

export async function deleteAdminServiceAction(
  serviceId: string
): Promise<AdminActionResult> {
  const admin = await getAdminActionUser()

  if (!admin.ok) return admin
  if (!ObjectId.isValid(serviceId)) {
    return { ok: false, error: "That service could not be found." }
  }

  const result = await db
    .collection("services")
    .deleteOne({ _id: new ObjectId(serviceId) })

  if (result.deletedCount === 0) {
    return { ok: false, error: "That service could not be found." }
  }

  revalidateAdminPages()
  return { ok: true }
}
