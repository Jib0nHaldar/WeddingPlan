import { serverApiFetch } from "@/lib/api/server"
import { getServiceCategory } from "@/lib/service-categories"
import { normalizeRole } from "@/lib/roles"
import type {
  AdminService,
  AdminTransaction,
  AdminUser,
} from "@/types/admin"
import type { VendorServiceStatus } from "@/types/services"

export type { AdminService, AdminUser } from "@/types/admin"

type ApiUser = {
  _id?: unknown
  id?: unknown
  name?: unknown
  email?: unknown
  role?: unknown
  phone?: unknown
  city?: unknown
  businessName?: unknown
  blocked?: unknown
  isBlocked?: unknown
  emailVerified?: unknown
  createdAt?: unknown
}

type ApiAdminService = {
  _id?: unknown
  id?: unknown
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
  createdAt?: unknown
}

type ApiTransaction = {
  _id?: unknown
  id?: unknown
  vendorId?: unknown
  vendorName?: unknown
  vendorEmail?: unknown
  plan?: unknown
  amount?: unknown
  currency?: unknown
  status?: unknown
  stripeSessionId?: unknown
  stripeSubscriptionId?: unknown
  createdAt?: unknown
}

function toDateString(value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return typeof value === "string" ? value : null
}

function toServiceStatus(value: unknown): VendorServiceStatus {
  return value === "approved" || value === "rejected" ? value : "pending"
}

export async function getAdminDashboardStats() {
  return serverApiFetch<{
    totalUsers: number
    totalVendors: number
    totalCustomers: number
    totalServices: number
    pendingServices: number
    totalTransactions: number
  }>("/admin/stats")
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const users = await serverApiFetch<ApiUser[]>("/admin/users")

  return users.map((user) => ({
    id: String(user._id ?? user.id ?? ""),
    name: typeof user.name === "string" ? user.name : "WedPlan user",
    email: typeof user.email === "string" ? user.email : "",
    role: normalizeRole(user.role),
    phone: typeof user.phone === "string" ? user.phone : null,
    city: typeof user.city === "string" ? user.city : null,
    businessName:
      typeof user.businessName === "string" ? user.businessName : null,
    blocked: user.blocked === true || user.isBlocked === true,
    emailVerified: user.emailVerified === true,
    createdAt: toDateString(user.createdAt),
  }))
}

export async function getAdminServices(): Promise<AdminService[]> {
  const services = await serverApiFetch<ApiAdminService[]>("/admin/services")

  return services.map((service) => {
    const category = getServiceCategory(service.category)
    const name =
      typeof service.name === "string" && service.name.trim()
        ? service.name
        : typeof service.serviceName === "string" && service.serviceName.trim()
          ? service.serviceName
          : "Wedding service"

    return {
      id: String(service._id ?? service.id ?? ""),
      vendorId:
        typeof service.vendorId === "string" ? service.vendorId : "",
      vendorName:
        typeof service.vendorName === "string" && service.vendorName.trim()
          ? service.vendorName
          : "Wedding professional",
      name,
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
      active: service.active !== false && service.isActive !== false,
      createdAt: toDateString(service.createdAt),
    }
  })
}

export async function getAdminTransactions(): Promise<AdminTransaction[]> {
  const transactions = await serverApiFetch<ApiTransaction[]>(
    "/admin/transactions"
  )

  return transactions.map((transaction) => ({
    id: String(transaction._id ?? transaction.id ?? ""),
    vendorId:
      typeof transaction.vendorId === "string" ? transaction.vendorId : "",
    vendorName:
      typeof transaction.vendorName === "string" && transaction.vendorName
        ? transaction.vendorName
        : "Vendor",
    vendorEmail:
      typeof transaction.vendorEmail === "string"
        ? transaction.vendorEmail
        : "",
    plan:
      typeof transaction.plan === "string" ? transaction.plan : "premium",
    amount:
      typeof transaction.amount === "number" ? transaction.amount : 0,
    currency:
      typeof transaction.currency === "string"
        ? transaction.currency
        : "usd",
    status:
      typeof transaction.status === "string" ? transaction.status : "pending",
    stripeSessionId:
      typeof transaction.stripeSessionId === "string"
        ? transaction.stripeSessionId
        : null,
    stripeSubscriptionId:
      typeof transaction.stripeSubscriptionId === "string"
        ? transaction.stripeSubscriptionId
        : null,
    createdAt: toDateString(transaction.createdAt),
  }))
}
