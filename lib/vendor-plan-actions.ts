"use server"

import { ObjectId } from "mongodb"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { db } from "@/lib/mongo"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import type { ActionResult } from "@/types/common"

type UpgradeResult = ActionResult

export async function upgradeVendorPlanAction(): Promise<UpgradeResult> {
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
      error: "Only vendor accounts can change a subscription plan.",
    }
  }

  if (!ObjectId.isValid(session.user.id)) {
    return { ok: false, error: "We couldn't find your account." }
  }

  try {
    const result = await db.collection("user").updateOne(
      { _id: new ObjectId(session.user.id) },
      {
        $set: {
          vendorPlan: "premium",
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return { ok: false, error: "We couldn't find your account." }
    }

    revalidatePath("/dashboard/vendor")
    revalidatePath("/dashboard/vendor/subscription")
    revalidatePath("/dashboard/vendor/services")
    revalidatePath("/dashboard/vendor/settings")

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't upgrade your plan. Please try again.",
    }
  }
}
