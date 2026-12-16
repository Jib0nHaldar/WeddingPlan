"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import { parseServiceDraft } from "@/lib/service-form"
import type { ActionResult } from "@/types/common"
import {
  countActiveServices,
  deleteVendorService,
  getVendorService,
  insertVendorService,
  setVendorServiceActive,
  updateVendorService,
} from "@/lib/services"
import { activeServiceLimit, normalizeVendorPlan } from "@/lib/vendor-plan"
import type { VendorPlan } from "@/types/vendor-plan"

type ServiceActionResult = ActionResult

type VendorSession = {
  userId: string
  userName: string
  plan: VendorPlan
}

async function getVendorSession(): Promise<
  { ok: true; session: VendorSession } | { ok: false; error: string }
> {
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
      error: "Only vendor accounts can manage wedding services.",
    }
  }

  return {
    ok: true,
    session: {
      userId: session.user.id,
      userName: session.user.name,
      plan: normalizeVendorPlan(session.user.vendorPlan),
    },
  }
}

function revalidateVendorServices() {
  revalidatePath("/dashboard/vendor")
  revalidatePath("/dashboard/vendor/services")
  revalidatePath("/dashboard/vendor/subscription")
}

async function isUnderActiveServiceLimit(vendorId: string, plan: VendorPlan) {
  const limit = activeServiceLimit(plan)

  if (limit === null) {
    return true
  }

  return (await countActiveServices(vendorId)) < limit
}

export async function createVendorService(input: {
  name: unknown
  category: unknown
  price: unknown
  location: unknown
  description: unknown
  images: unknown
}): Promise<ServiceActionResult> {
  const current = await getVendorSession()

  if (!current.ok) {
    return current
  }

  const parsed = parseServiceDraft(input)

  if (!parsed.ok) {
    return { ok: false, error: parsed.error }
  }

  if (
    !(await isUnderActiveServiceLimit(
      current.session.userId,
      current.session.plan
    ))
  ) {
    return {
      ok: false,
      error:
        "Your Free Plan allows up to 3 active services. Upgrade to Premium or deactivate a service first.",
    }
  }

  try {
    await insertVendorService({
      vendorId: current.session.userId,
      vendorName: current.session.userName,
      draft: parsed.value,
    })

    revalidateVendorServices()

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't save your service. Please try again.",
    }
  }
}

export async function updateVendorServiceAction({
  serviceId,
  ...input
}: {
  serviceId: string
  name: unknown
  category: unknown
  price: unknown
  location: unknown
  description: unknown
  images: unknown
}): Promise<ServiceActionResult> {
  const current = await getVendorSession()

  if (!current.ok) {
    return current
  }

  const parsed = parseServiceDraft(input)

  if (!parsed.ok) {
    return { ok: false, error: parsed.error }
  }

  try {
    const result = await updateVendorService({
      vendorId: current.session.userId,
      serviceId,
      draft: parsed.value,
    })

    if (!result.ok) {
      return result
    }

    revalidateVendorServices()

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't update your service. Please try again.",
    }
  }
}

export async function deleteVendorServiceAction(
  serviceId: string
): Promise<ServiceActionResult> {
  const current = await getVendorSession()

  if (!current.ok) {
    return current
  }

  try {
    const result = await deleteVendorService({
      vendorId: current.session.userId,
      serviceId,
    })

    if (!result.ok) {
      return result
    }

    revalidateVendorServices()

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't delete that service. Please try again.",
    }
  }
}

export async function setVendorServiceActiveAction({
  serviceId,
  active,
}: {
  serviceId: string
  active: boolean
}): Promise<ServiceActionResult> {
  const current = await getVendorSession()

  if (!current.ok) {
    return current
  }

  try {
    const service = await getVendorService(current.session.userId, serviceId)

    if (!service) {
      return { ok: false, error: "That service could not be found." }
    }

    if (service.active === active) {
      return { ok: true }
    }

    if (
      active &&
      !(await isUnderActiveServiceLimit(
        current.session.userId,
        current.session.plan
      ))
    ) {
      return {
        ok: false,
        error:
          "Your Free Plan allows up to 3 active services. Upgrade to Premium or deactivate another service first.",
      }
    }

    const result = await setVendorServiceActive({
      vendorId: current.session.userId,
      serviceId,
      active,
    })

    if (!result.ok) {
      return result
    }

    revalidateVendorServices()

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't update availability. Please try again.",
    }
  }
}
