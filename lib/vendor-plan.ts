import type { VendorPlan } from "@/types/vendor-plan"

export type { VendorPlan } from "@/types/vendor-plan"

export const vendorPlans = [
  "free",
  "premium",
] as const satisfies ReadonlyArray<VendorPlan>

export const FREE_ACTIVE_SERVICE_LIMIT = 3
export const PREMIUM_MONTHLY_PRICE = 29

export function normalizeVendorPlan(value: unknown): VendorPlan {
  return value === "premium" ? "premium" : "free"
}

/**
 * Resolves the active plan for a session user, preferring the spec fields and
 * treating an expired Premium subscription as Free.
 */
export function resolveUserVendorPlan(user: {
  subscriptionPlan?: unknown
  vendorPlan?: unknown
  subscriptionExpiresAt?: unknown
} | null | undefined): VendorPlan {
  if (!user) return "free"
  const plan = normalizeVendorPlan(user.subscriptionPlan ?? user.vendorPlan)
  if (plan !== "premium") return "free"

  const expires = user.subscriptionExpiresAt
  if (expires) {
    const date = expires instanceof Date ? expires : new Date(String(expires))
    if (!Number.isNaN(date.getTime()) && date.getTime() < Date.now()) {
      return "free"
    }
  }

  return "premium"
}

export function vendorPlanLabel(plan: VendorPlan) {
  return plan === "premium" ? "Premium Plan" : "Free Plan"
}

/**
 * Returns the maximum number of active services for a plan, or `null` when the
 * plan has no limit (Premium).
 */
export function activeServiceLimit(plan: VendorPlan) {
  return plan === "premium" ? null : FREE_ACTIVE_SERVICE_LIMIT
}
