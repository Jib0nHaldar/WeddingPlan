export const vendorPlans = ["free", "premium"] as const

export type VendorPlan = (typeof vendorPlans)[number]

export const FREE_ACTIVE_SERVICE_LIMIT = 3
export const PREMIUM_MONTHLY_PRICE = 29

export function normalizeVendorPlan(value: unknown): VendorPlan {
  return value === "premium" ? "premium" : "free"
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
