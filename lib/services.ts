import { serverApiFetch } from "@/lib/api/server"
import { ApiError } from "@/lib/api/errors"
import {
  getServices as getPublicServicesFromApi,
  getService as getPublicServiceFromApi,
  mapVendorService,
  type ApiService,
} from "@/lib/api/services"
import type {
  PublicServiceSummary,
  VendorServiceSummary,
} from "@/types/services"

export type {
  PublicServiceSummary,
  VendorServiceStatus,
  VendorServiceSummary,
} from "@/types/services"

/** Returns only listings approved by an administrator and currently active. */
export function getPublicServices(): Promise<PublicServiceSummary[]> {
  return getPublicServicesFromApi()
}

export function getPublicService(
  serviceId: string
): Promise<PublicServiceSummary | null> {
  return getPublicServiceFromApi(serviceId)
}

/** Returns every service the signed-in vendor has submitted, newest first. */
export async function getVendorServices(
  _vendorId?: string
): Promise<VendorServiceSummary[]> {
  void _vendorId
  const services = await serverApiFetch<ApiService[]>("/services/mine")
  return services.map(mapVendorService)
}

export async function getVendorService(
  _vendorId: string,
  serviceId: string
): Promise<VendorServiceSummary | null> {
  void _vendorId
  if (!serviceId) {
    return null
  }

  try {
    const service = await serverApiFetch<ApiService>(
      `/services/mine/${encodeURIComponent(serviceId)}`
    )
    return mapVendorService(service)
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) {
      return null
    }
    throw error
  }
}
