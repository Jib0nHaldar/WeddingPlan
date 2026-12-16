import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { isUserBlocked } from "@/lib/user-status"
import { storeServiceImage } from "@/lib/service-images"

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return Response.json(
      { error: "Please sign in before uploading a profile photo." },
      { status: 401 }
    )
  }

  if (await isUserBlocked(session.user.id)) {
    return Response.json({ error: "This account is blocked." }, { status: 403 })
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
      { error: "Choose a profile photo to upload." },
      { status: 400 }
    )
  }

  const result = await storeServiceImage({ file })

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 })
  }

  return Response.json({ url: result.url })
}
