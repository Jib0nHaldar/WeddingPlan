const PROFILE_MAX_DIMENSION = 256
const PROFILE_QUALITY = 0.85

const SERVICE_MAX_DIMENSION = 720
const SERVICE_START_QUALITY = 0.72
const SERVICE_MIN_QUALITY = 0.4
const SERVICE_MAX_LENGTH = 300_000

async function readImage(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error("Unreadable file"))
    reader.readAsDataURL(file)
  })

  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image()
    element.onload = () => resolve(element)
    element.onerror = () => reject(new Error("Invalid image"))
    element.src = dataUrl
  })
}

function renderImage(
  image: HTMLImageElement,
  maxDimension: number,
  quality: number
) {
  const scale = Math.min(
    1,
    maxDimension / Math.max(image.naturalWidth, image.naturalHeight)
  )
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Canvas is not supported")
  }

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)

  return canvas.toDataURL("image/jpeg", quality)
}

/**
 * Resizes a picked image into a small JPEG data URL for preview before hosting.
 */
export async function fileToProfileImage(file: File) {
  const image = await readImage(file)

  return renderImage(image, PROFILE_MAX_DIMENSION, PROFILE_QUALITY)
}

/**
 * Compresses a service photo to a data URL sized for a listing card. Quality is
 * reduced until the result is small enough to upload comfortably.
 */
export async function fileToServiceImage(file: File) {
  const image = await readImage(file)
  let quality = SERVICE_START_QUALITY
  let dataUrl = renderImage(image, SERVICE_MAX_DIMENSION, quality)

  while (dataUrl.length > SERVICE_MAX_LENGTH && quality > SERVICE_MIN_QUALITY) {
    quality = Math.max(SERVICE_MIN_QUALITY, quality - 0.12)
    dataUrl = renderImage(image, SERVICE_MAX_DIMENSION, quality)
  }

  if (dataUrl.length > SERVICE_MAX_LENGTH) {
    dataUrl = renderImage(image, 520, SERVICE_MIN_QUALITY)
  }

  return dataUrl
}

/** Converts a compressed data URL back into a file for the upload endpoint. */
export async function dataUrlToFile(dataUrl: string, filename: string) {
  const response = await fetch(dataUrl)
  const blob = await response.blob()

  return new File([blob], filename, {
    type: blob.type || "image/jpeg",
  })
}

/** Uploads a compressed profile image to ImgBB through the authenticated app API. */
export async function uploadProfileImage(dataUrl: string) {
  const file = await dataUrlToFile(dataUrl, "profile-image.jpg")
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/uploads/profile-image", {
    method: "POST",
    body: formData,
  })
  const payload: unknown = await response.json().catch(() => null)
  const result =
    typeof payload === "object" && payload !== null
      ? (payload as { url?: unknown; error?: unknown })
      : null

  if (!response.ok || typeof result?.url !== "string") {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "We couldn't upload your profile photo. Please try again."
    )
  }

  return result.url
}
