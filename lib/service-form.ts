import {
  isServiceCategory,
  type ServiceCategory,
} from "@/lib/service-categories"

export const SERVICE_LIMITS = {
  nameMin: 3,
  nameMax: 80,
  locationMin: 2,
  locationMax: 100,
  descriptionMin: 20,
  descriptionMax: 1000,
  maxPrice: 1_000_000,
  maxImages: 4,
  maxImageLength: 400_000,
  maxImagesTotalLength: 1_000_000,
} as const

export type ServiceDraft = {
  name: string
  category: ServiceCategory
  price: number
  location: string
  description: string
  images: string[]
}

export type ServiceDraftResult =
  { ok: true; value: ServiceDraft } | { ok: false; error: string }

function fail(error: string): ServiceDraftResult {
  return { ok: false, error }
}

/**
 * Validates the small, flat shape submitted by the add-service form. Shared by
 * the client form (for instant feedback) and the server action (as the source
 * of truth) so both agree on the limits.
 */
export function parseServiceDraft(input: {
  name: unknown
  category: unknown
  price: unknown
  location: unknown
  description: unknown
  images: unknown
}): ServiceDraftResult {
  const name = typeof input.name === "string" ? input.name.trim() : ""

  if (name.length < SERVICE_LIMITS.nameMin) {
    return fail(
      `Service name must be at least ${SERVICE_LIMITS.nameMin} characters.`
    )
  }

  if (name.length > SERVICE_LIMITS.nameMax) {
    return fail(
      `Service name must be ${SERVICE_LIMITS.nameMax} characters or fewer.`
    )
  }

  if (!isServiceCategory(input.category)) {
    return fail("Choose a service category.")
  }

  const price =
    typeof input.price === "number" ? input.price : Number(input.price)

  if (!Number.isFinite(price) || price <= 0) {
    return fail("Enter a starting price greater than 0.")
  }

  if (price > SERVICE_LIMITS.maxPrice) {
    return fail(
      `Starting price must be $${SERVICE_LIMITS.maxPrice.toLocaleString("en-US")} or less.`
    )
  }

  const location =
    typeof input.location === "string" ? input.location.trim() : ""

  if (location.length < SERVICE_LIMITS.locationMin) {
    return fail("Add the location or area you cover.")
  }

  if (location.length > SERVICE_LIMITS.locationMax) {
    return fail(
      `Location must be ${SERVICE_LIMITS.locationMax} characters or fewer.`
    )
  }

  const description =
    typeof input.description === "string" ? input.description.trim() : ""

  if (description.length < SERVICE_LIMITS.descriptionMin) {
    return fail(
      `Describe the service in at least ${SERVICE_LIMITS.descriptionMin} characters.`
    )
  }

  if (description.length > SERVICE_LIMITS.descriptionMax) {
    return fail(
      `Description must be ${SERVICE_LIMITS.descriptionMax} characters or fewer.`
    )
  }

  const images = Array.isArray(input.images) ? input.images : []

  if (images.length > SERVICE_LIMITS.maxImages) {
    return fail(`Add up to ${SERVICE_LIMITS.maxImages} photos.`)
  }

  if (
    !images.every(
      (image) =>
        typeof image === "string" &&
        image.startsWith("data:image/") &&
        image.length <= SERVICE_LIMITS.maxImageLength
    )
  ) {
    return fail(
      "One of those photos could not be processed. Please add it again."
    )
  }

  if (
    images.reduce((total, image) => total + image.length, 0) >
    SERVICE_LIMITS.maxImagesTotalLength
  ) {
    return fail("Those photos are too large together. Try fewer photos.")
  }

  return {
    ok: true,
    value: {
      name,
      category: input.category,
      price: Math.round(price),
      location,
      description,
      images: images as string[],
    },
  }
}
