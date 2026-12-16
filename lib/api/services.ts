import { getServiceCategory } from "@/lib/service-categories"
import type { PublicServiceSummary } from "@/types/services"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

type ApiService = {
  _id: string
  vendorId: string
  vendorName?: string
  name: string
  category: string
  price: number
  location?: string
  description?: string
  images?: string[]
  status: string
  active?: boolean
  vendorPlan?: "free" | "premium"
}

export const getServices = async (): Promise<PublicServiceSummary[]> => {
  const response = await fetch(`${BASE_URL}/services`)
  if (!response.ok) {
    throw new Error("Failed to fetch services")
  }
  const services = (await response.json()) as ApiService[]

  return services.flatMap((service) => {
    const category = getServiceCategory(service.category)

    if (
      service.status !== "approved" ||
      service.active === false ||
      !category
    ) {
      return []
    }

    return [
      {
        id: service._id,
        name: service.name,
        category: category.value,
        categoryLabel: category.label,
        price: service.price,
        location: service.location ?? "",
        description: service.description ?? "",
        images: service.images ?? [],
        vendorId: service.vendorId,
        vendorName: service.vendorName ?? "Wedding professional",
        vendorPlan: service.vendorPlan ?? "free",
      },
    ]
  })
}
