import type { AppRole } from "@/types/app"

export type { AppRole } from "@/types/app"

export function normalizeRole(role: unknown): AppRole {
  return role === "vendor" || role === "admin" ? role : "customer"
}

export function dashboardPath(role: AppRole) {
  return `/dashboard/${role}`
}
