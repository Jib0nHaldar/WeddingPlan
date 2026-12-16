import type { AppRole } from "@/types/app"
import type { ServiceCategory } from "@/lib/service-categories"
import type { VendorServiceStatus } from "@/types/services"

export type AdminUser = {
  id: string
  name: string
  email: string
  role: AppRole
  phone: string | null
  city: string | null
  businessName: string | null
  blocked: boolean
  emailVerified: boolean
  createdAt: string | null
}

export type AdminService = {
  id: string
  vendorId: string
  vendorName: string
  name: string
  category: ServiceCategory
  categoryLabel: string
  price: number
  location: string
  description: string
  images: string[]
  status: VendorServiceStatus
  active: boolean
  createdAt: string | null
}
