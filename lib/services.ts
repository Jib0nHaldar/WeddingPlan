import { ObjectId } from "mongodb"

import { db } from "@/lib/mongo"
import {
  getServiceCategory,
  type ServiceCategory,
} from "@/lib/service-categories"
import type { ServiceDraft } from "@/lib/service-form"

export type VendorServiceStatus = "pending" | "approved" | "rejected"

export type VendorServiceSummary = {
  id: string
  name: string
  category: ServiceCategory
  categoryLabel: string
  price: number
  location: string
  description: string
  images: string[]
  status: VendorServiceStatus
  active: boolean
  createdAt: string
}

export type ServiceMutationResult = { ok: true } | { ok: false; error: string }

type ServiceDocument = {
  _id: ObjectId
  vendorId?: unknown
  name?: unknown
  category?: unknown
  price?: unknown
  location?: unknown
  description?: unknown
  images?: unknown
  status?: unknown
  active?: unknown
  createdAt?: unknown
}

function normalizeStatus(value: unknown): VendorServiceStatus {
  return value === "approved" || value === "rejected" ? value : "pending"
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  return typeof value === "string" ? value : null
}

function normalizeService(document: ServiceDocument): VendorServiceSummary {
  const category = getServiceCategory(document.category)

  return {
    id: String(document._id),
    name: typeof document.name === "string" ? document.name : "Wedding service",
    category: category?.value ?? "photography",
    categoryLabel: category?.label ?? "Wedding service",
    price: typeof document.price === "number" ? document.price : 0,
    location: typeof document.location === "string" ? document.location : "",
    description:
      typeof document.description === "string" ? document.description : "",
    images: Array.isArray(document.images)
      ? document.images.filter(
          (image): image is string => typeof image === "string"
        )
      : [],
    status: normalizeStatus(document.status),
    active: document.active !== false,
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

function toObjectId(id: string) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null
}

/** Returns every service the vendor has submitted, newest first. */
export async function getVendorServices(vendorId: string) {
  const documents = await db
    .collection<ServiceDocument>("services")
    .find({ vendorId })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()

  return documents.map(normalizeService)
}

export async function getVendorService(vendorId: string, serviceId: string) {
  const objectId = toObjectId(serviceId)

  if (!objectId) {
    return null
  }

  const document = await db
    .collection<ServiceDocument>("services")
    .findOne({ vendorId, _id: objectId })

  return document ? normalizeService(document) : null
}

/** Counts listings that are currently active, including pending review. */
export async function countActiveServices(vendorId: string) {
  return db.collection("services").countDocuments({
    vendorId,
    active: { $ne: false },
  })
}

/**
 * Returns the ids of a vendor's services in both ObjectId and string form so
 * booking requests can be linked by `serviceId` regardless of how they stored
 * the reference.
 */
export async function getVendorServiceIdValues(vendorId: string) {
  const documents = await db
    .collection<ServiceDocument>("services")
    .find({ vendorId })
    .project<{ _id: unknown }>({ _id: 1 })
    .toArray()

  return documents.flatMap((document) => [document._id, String(document._id)])
}

export async function insertVendorService({
  vendorId,
  vendorName,
  draft,
}: {
  vendorId: string
  vendorName: string
  draft: ServiceDraft
}) {
  const now = new Date()
  const result = await db.collection("services").insertOne({
    vendorId,
    vendorName,
    ...draft,
    status: "pending" satisfies VendorServiceStatus,
    active: true,
    createdAt: now,
    updatedAt: now,
  })

  return String(result.insertedId)
}

export async function updateVendorService({
  vendorId,
  serviceId,
  draft,
}: {
  vendorId: string
  serviceId: string
  draft: ServiceDraft
}): Promise<ServiceMutationResult> {
  const objectId = toObjectId(serviceId)

  if (!objectId) {
    return { ok: false, error: "That service could not be found." }
  }

  const result = await db
    .collection("services")
    .updateOne(
      { vendorId, _id: objectId },
      {
        $set: {
          ...draft,
          status: "pending" satisfies VendorServiceStatus,
          updatedAt: new Date(),
        },
      }
    )

  if (result.matchedCount === 0) {
    return { ok: false, error: "That service could not be found." }
  }

  return { ok: true }
}

export async function deleteVendorService({
  vendorId,
  serviceId,
}: {
  vendorId: string
  serviceId: string
}): Promise<ServiceMutationResult> {
  const objectId = toObjectId(serviceId)

  if (!objectId) {
    return { ok: false, error: "That service could not be found." }
  }

  const result = await db
    .collection("services")
    .deleteOne({ vendorId, _id: objectId })

  if (result.deletedCount === 0) {
    return { ok: false, error: "That service could not be found." }
  }

  return { ok: true }
}

export async function setVendorServiceActive({
  vendorId,
  serviceId,
  active,
}: {
  vendorId: string
  serviceId: string
  active: boolean
}): Promise<ServiceMutationResult> {
  const objectId = toObjectId(serviceId)

  if (!objectId) {
    return { ok: false, error: "That service could not be found." }
  }

  const result = await db
    .collection("services")
    .updateOne(
      { vendorId, _id: objectId },
      { $set: { active, updatedAt: new Date() } }
    )

  if (result.matchedCount === 0) {
    return { ok: false, error: "That service could not be found." }
  }

  return { ok: true }
}
