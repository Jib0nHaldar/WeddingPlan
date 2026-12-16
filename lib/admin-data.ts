import { ObjectId } from "mongodb"

import { db } from "@/lib/mongo"
import {
  getServiceCategory,
  type ServiceCategory,
} from "@/lib/service-categories"
import { normalizeRole, type AppRole } from "@/lib/roles"
import type { VendorServiceStatus } from "@/lib/services"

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

function toDateString(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === "string" ? value : null
}

function toServiceStatus(value: unknown): VendorServiceStatus {
  return value === "approved" || value === "rejected" ? value : "pending"
}

export async function getAdminDashboardStats() {
  const users = db.collection("user")
  const services = db.collection("services")

  const [
    totalUsers,
    totalVendors,
    totalCustomers,
    totalServices,
    pendingServices,
    totalTransactions,
  ] = await Promise.all([
    users.countDocuments({}),
    users.countDocuments({ role: "vendor" }),
    users.countDocuments({ role: "customer" }),
    services.countDocuments({}),
    services.countDocuments({ status: "pending" }),
    db.collection("transactions").countDocuments({}),
  ])

  return {
    totalUsers,
    totalVendors,
    totalCustomers,
    totalServices,
    pendingServices,
    totalTransactions,
  }
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const documents = await db
    .collection("user")
    .find({})
    .sort({ createdAt: -1 })
    .project<{
      _id: ObjectId
      name?: unknown
      email?: unknown
      role?: unknown
      phone?: unknown
      city?: unknown
      businessName?: unknown
      blocked?: unknown
      emailVerified?: unknown
      createdAt?: unknown
    }>({
      name: 1,
      email: 1,
      role: 1,
      phone: 1,
      city: 1,
      businessName: 1,
      blocked: 1,
      emailVerified: 1,
      createdAt: 1,
    })
    .toArray()

  return documents.map((user) => ({
    id: String(user._id),
    name: typeof user.name === "string" ? user.name : "WeddingPlan user",
    email: typeof user.email === "string" ? user.email : "",
    role: normalizeRole(user.role),
    phone: typeof user.phone === "string" ? user.phone : null,
    city: typeof user.city === "string" ? user.city : null,
    businessName:
      typeof user.businessName === "string" ? user.businessName : null,
    blocked: user.blocked === true,
    emailVerified: user.emailVerified === true,
    createdAt: toDateString(user.createdAt),
  }))
}

export async function getAdminServices(): Promise<AdminService[]> {
  const documents = await db
    .collection("services")
    .find({})
    .sort({ createdAt: -1 })
    .project<{
      _id: ObjectId
      vendorId?: unknown
      vendorName?: unknown
      name?: unknown
      category?: unknown
      price?: unknown
      location?: unknown
      description?: unknown
      images?: unknown
      status?: unknown
      active?: unknown
      createdAt?: unknown
    }>({
      vendorId: 1,
      vendorName: 1,
      name: 1,
      category: 1,
      price: 1,
      location: 1,
      description: 1,
      images: 1,
      status: 1,
      active: 1,
      createdAt: 1,
    })
    .toArray()

  return documents.map((service) => {
    const category = getServiceCategory(service.category)

    return {
      id: String(service._id),
      vendorId:
        typeof service.vendorId === "string"
          ? service.vendorId
          : service.vendorId instanceof ObjectId
            ? String(service.vendorId)
            : "",
      vendorName:
        typeof service.vendorName === "string" && service.vendorName.trim()
          ? service.vendorName
          : "Wedding professional",
      name: typeof service.name === "string" ? service.name : "Wedding service",
      category: category?.value ?? "photography",
      categoryLabel: category?.label ?? "Wedding service",
      price: typeof service.price === "number" ? service.price : 0,
      location: typeof service.location === "string" ? service.location : "",
      description:
        typeof service.description === "string" ? service.description : "",
      images: Array.isArray(service.images)
        ? service.images.filter(
            (image): image is string => typeof image === "string"
          )
        : [],
      status: toServiceStatus(service.status),
      active: service.active !== false,
      createdAt: toDateString(service.createdAt),
    }
  })
}
