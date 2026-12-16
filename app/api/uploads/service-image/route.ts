import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import {
  SERVICE_IMAGE_MAX_BYTES,
  storeServiceImage,
} from "@/lib/service-images"

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return Response.json(
      { error: "Your session expired. Please sign in again." },
      { status: 401 }
    )
  }

  if (await isUserBlocked(session.user.id)) {
    return Response.json({ error: "This account is blocked." }, { status: 403 })
  }

  if (normalizeRole(session.user.role) !== "vendor") {
    return Response.json(
      { error: "Only vendor accounts can upload service images." },
      { status: 403 }
    )
  }

  let formData: FormData

  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 })
  }

  const file = formData.get("file")

  if (!(file instanceof File)) {
    return Response.json(
      { error: "Choose an image file to upload." },
      { status: 400 }
    )
  }

  if (file.size > SERVICE_IMAGE_MAX_BYTES) {
    return Response.json(
      { error: "Service images must be 4MB or smaller." },
      { status: 413 }
    )
  }

  const result = await storeServiceImage({ file })

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 })
  }

  return Response.json({ url: result.url })
}
