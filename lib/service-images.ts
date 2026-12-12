export const SERVICE_IMAGE_MAX_BYTES = 4 * 1024 * 1024

export const SERVICE_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const

type StoreServiceImageResult =
  { ok: true; url: string } | { ok: false; error: string }

async function uploadToImgbb(buffer: Buffer) {
  const apiKey = process.env.IMGBB_API_KEY

  if (!apiKey) {
    throw new Error(
      "Image hosting is not configured. Add IMGBB_API_KEY to the environment."
    )
  }

  const body = new URLSearchParams()
  body.set("image", buffer.toString("base64"))

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body,
      signal: AbortSignal.timeout(20_000),
    }
  )

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error("ImgBB rejected the image upload.")
  }

  const data =
    typeof payload === "object" && payload !== null && "data" in payload
      ? (payload as { data?: { display_url?: unknown; url?: unknown } }).data
      : null
  const url = data?.display_url ?? data?.url

  if (typeof url !== "string" || !url.startsWith("https://")) {
    throw new Error("ImgBB did not return a valid image URL.")
  }

  return url
}

/**
 * Uploads a vendor service image to ImgBB and returns its public URL, which is
 * the value stored in the service document.
 */
export async function storeServiceImage({
  file,
}: {
  file: File
}): Promise<StoreServiceImageResult> {
  if (
    !SERVICE_IMAGE_TYPES.includes(
      file.type as (typeof SERVICE_IMAGE_TYPES)[number]
    )
  ) {
    return { ok: false, error: "Upload a PNG, JPG or WebP image." }
  }

  if (file.size <= 0) {
    return { ok: false, error: "That image file is empty." }
  }

  if (file.size > SERVICE_IMAGE_MAX_BYTES) {
    return { ok: false, error: "Service images must be 4MB or smaller." }
  }

  try {
    const url = await uploadToImgbb(Buffer.from(await file.arrayBuffer()))

    return { ok: true, url }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error && error.message
          ? error.message
          : "We couldn't upload that image. Please try again.",
    }
  }
}
