"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/roles"
import { parseServiceDraft } from "@/lib/service-form"
import { insertVendorService } from "@/lib/services"

type CreateServiceResult = { ok: true } | { ok: false; error: string }

export async function createVendorService(input: {
  name: unknown
  category: unknown
  price: unknown
  location: unknown
  description: unknown
  images: unknown
}): Promise<CreateServiceResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      ok: false,
      error: "Your session expired. Please sign in again.",
    }
  }

  if (normalizeRole(session.user.role) !== "vendor") {
    return {
      ok: false,
      error: "Only vendor accounts can publish wedding services.",
    }
  }

  const parsed = parseServiceDraft(input)

  if (!parsed.ok) {
    return { ok: false, error: parsed.error }
  }

  try {
    await insertVendorService({
      vendorId: session.user.id,
      vendorName: session.user.name,
      draft: parsed.value,
    })

    revalidatePath("/dashboard/vendor/services")
    revalidatePath("/dashboard/vendor")

    return { ok: true }
  } catch {
    return {
      ok: false,
      error: "We couldn't save your service. Please try again.",
    }
  }
}
