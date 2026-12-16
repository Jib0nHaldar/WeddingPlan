import type { ServiceCategory } from "@/lib/service-categories"

export type VendorServiceStatus = "pending" | "approved" | "rejected"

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

export type PublicServiceSummary = {
  id: string
  name: string
  category: ServiceCategory
  categoryLabel: string
  price: number
  location: string
  description: string
  images: string[]
  vendorId: string
  vendorName: string
  vendorPlan: "free" | "premium"
}
