import { getServiceCategory } from "@/lib/service-categories"
import { serverApiFetch } from "@/lib/api/server"
import { ApiError } from "@/lib/api/errors"
import type {
  PublicServiceSummary,
  VendorServiceStatus,
  VendorServiceSummary,
} from "@/types/services"

export type ApiService = {
  _id?: string
  id?: string
  vendorId?: unknown
  vendorName?: unknown
  name?: unknown
  serviceName?: unknown
  category?: unknown
  price?: unknown
  location?: unknown
  description?: unknown
  images?: unknown
  status?: unknown
  active?: unknown
  isActive?: unknown
  vendorPlan?: unknown
  createdAt?: unknown
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  return typeof value === "string" ? value : null
}

function normalizeStatus(value: unknown): VendorServiceStatus {
  return value === "approved" || value === "rejected" ? value : "pending"
}

function readImages(value: unknown) {
  return Array.isArray(value)
    ? value.filter((image): image is string => typeof image === "string")
    : []
}

function isActiveDocument(document: ApiService) {
  return document.active !== false && document.isActive !== false
}

export function mapVendorService(
  document: ApiService
): VendorServiceSummary {
  const category = getServiceCategory(document.category)
  const name =
    (typeof document.name === "string" && document.name.trim()) ||
    (typeof document.serviceName === "string" && document.serviceName.trim()) ||
    "Wedding service"

  return {
    id: String(document._id ?? document.id ?? ""),
    name,
    category: category?.value ?? "photography",
    categoryLabel: category?.label ?? "Wedding service",
    price: typeof document.price === "number" ? document.price : 0,
    location: typeof document.location === "string" ? document.location : "",
    description:
      typeof document.description === "string" ? document.description : "",
    images: readImages(document.images),
    status: normalizeStatus(document.status),
    active: isActiveDocument(document),
    createdAt: toIsoString(document.createdAt) ?? new Date().toISOString(),
  }
}

export function mapPublicService(
  document: ApiService
): PublicServiceSummary | null {
  const category = getServiceCategory(document.category)
  const vendorId =
    typeof document.vendorId === "string" ? document.vendorId : ""

  if (!category || !vendorId || !isActiveDocument(document)) {
    return null
  }

  const name =
    (typeof document.name === "string" && document.name.trim()) ||
    (typeof document.serviceName === "string" && document.serviceName.trim()) ||
    "Wedding service"

  return {
    id: String(document._id ?? document.id ?? ""),
    name,
    category: category.value,
    categoryLabel: category.label,
    price: typeof document.price === "number" ? document.price : 0,
    location: typeof document.location === "string" ? document.location : "",
    description:
      typeof document.description === "string" ? document.description : "",
    images: readImages(document.images),
    vendorId,
    vendorName:
      typeof document.vendorName === "string" && document.vendorName.trim()
        ? document.vendorName
        : "Wedding professional",
    vendorPlan: document.vendorPlan === "premium" ? "premium" : "free",
  }
}

export async function getServices(): Promise<PublicServiceSummary[]> {
  const services = await serverApiFetch<ApiService[]>("/services")

  return services
    .map(mapPublicService)
    .filter((service): service is PublicServiceSummary => service !== null)
}

export type PublicServicesResult = {
  services: PublicServiceSummary[]
  unavailable: boolean
}

export async function getServicesResult(): Promise<PublicServicesResult> {
  try {
    return { services: await getServices(), unavailable: false }
  } catch {
    return { services: [], unavailable: true }
  }
}

export type PublicServiceResult = {
  service: PublicServiceSummary | null
  unavailable: boolean
}

export async function getServiceResult(
  serviceId: string
): Promise<PublicServiceResult> {
  try {
    return { service: await getService(serviceId), unavailable: false }
  } catch {
    return { service: null, unavailable: true }
  }
}

export async function getService(
  serviceId: string
): Promise<PublicServiceSummary | null> {
  if (!serviceId) {
    return null
  }

  try {
    const service = await serverApiFetch<ApiService>(
      `/services/${encodeURIComponent(serviceId)}`
    )
    return mapPublicService(service)
  } catch (error) {
    if (error instanceof ApiError && error.status > 0 && error.status < 500) {
      return null
    }
    throw error
  }
}
