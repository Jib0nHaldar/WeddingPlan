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
  createdAt: string
}

type ServiceDocument = {
  _id: unknown
  name?: unknown
  category?: unknown
  price?: unknown
  location?: unknown
  description?: unknown
  images?: unknown
  status?: unknown
  createdAt?: unknown
}

function normalizeStatus(value: unknown): VendorServiceStatus {
  return value === "approved" || value === "rejected" ? value : "pending"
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
    createdAt:
      document.createdAt instanceof Date
        ? document.createdAt.toISOString()
        : new Date().toISOString(),
  }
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
    createdAt: now,
    updatedAt: now,
  })

  return String(result.insertedId)
}
