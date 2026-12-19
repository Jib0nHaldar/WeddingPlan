"use client"

import * as React from "react"
import {
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Infinity as InfinityIcon,
  Loader2,
  Sparkles,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { apiFetch } from "@/lib/api/client"
import {
  activeServiceLimit,
  FREE_ACTIVE_SERVICE_LIMIT,
  PREMIUM_MONTHLY_PRICE,
  vendorPlanLabel,
} from "@/lib/vendor-plan"
import type { VendorPlan } from "@/types/vendor-plan"

const freeFeatures = [
  `Up to ${FREE_ACTIVE_SERVICE_LIMIT} active services`,
  "Basic vendor dashboard",
  "Booking request management",
]

const premiumFeatures = [
  "Unlimited active services",
  "Premium badge on your profile",
  "All Free Plan features",
]

export function VendorSubscriptionPlans({
  plan,
  activeCount,
}: {
  plan: VendorPlan
  activeCount: number
}) {
  const currentPlan: VendorPlan = plan
  const [isUpgrading, setIsUpgrading] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error"
    text: string
  } | null>(null)

  const isPremium = currentPlan === "premium"
  const limit = activeServiceLimit(currentPlan)

  async function handleUpgrade() {
    if (isUpgrading || isPremium) {
      return
    }

    setIsUpgrading(true)
    setFeedback(null)

    try {
      const result = await apiFetch<{ url: string }>("/stripe/checkout", {
        method: "POST",
      })
      setFeedback({
        tone: "success",
        text: "Redirecting to secure Stripe Checkout…",
      })
      toast.success("Redirecting to secure checkout", {
        description: `Complete your $${PREMIUM_MONTHLY_PRICE}/month Premium subscription with Stripe.`,
      })
      window.location.assign(result.url)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't upgrade your plan. Please try again."
      setFeedback({
        tone: "error",
        text: message,
      })
      toast.error("Could not start checkout", { description: message })
    } finally {
      setIsUpgrading(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                isPremium
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                  : "bg-brand-soft text-brand-soft-foreground"
              )}
            >
              {isPremium ? (
                <Crown className="size-5" />
              ) : (
                <CreditCard className="size-5" />
              )}
            </span>
            <div>
              <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Current subscription plan
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-foreground">
                {vendorPlanLabel(currentPlan)}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset",
              isPremium
                ? "bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25"
                : "bg-brand-soft text-brand-soft-foreground ring-brand/20"
            )}
          >
            {isPremium ? <Crown className="size-3.5" /> : null}
            {isPremium ? "Premium" : "Free"}
          </span>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/70 bg-muted/20 px-5 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-center gap-2">
            {limit === null ? (
              <InfinityIcon className="size-4 shrink-0 text-brand" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0 text-brand" />
            )}
            Active services:{" "}
            <span className="font-medium text-foreground">
              {activeCount}
              {limit === null ? " · Unlimited" : ` of ${limit}`}
            </span>
          </p>
          {!isPremium ? (
            <p>
              Upgrade to Premium for unlimited listings and a premium badge.
            </p>
          ) : (
            <p>Your premium badge is shown across your vendor profile.</p>
          )}
        </div>
      </section>

      {feedback ? (
        <p
          role={feedback.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center gap-2 rounded-xl border px-4 py-3 text-sm",
            feedback.tone === "error"
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          )}
        >
          {feedback.tone === "error" ? (
            <TriangleAlert className="size-4 shrink-0" />
          ) : (
            <CheckCircle2 className="size-4 shrink-0" />
          )}
          {feedback.text}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          className={cn(
            "overflow-hidden rounded-2xl border bg-card shadow-xs",
            !isPremium
              ? "border-brand/40 ring-1 ring-brand/10"
              : "border-border/70"
          )}
        >
          <div className="border-b border-border/70 px-5 py-5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Free Plan
              </h2>
              {!isPremium ? (
                <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-soft-foreground">
                  Current plan
                </span>
              ) : null}
            </div>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="font-serif text-4xl font-semibold text-foreground">
                $0
              </span>
              <span className="text-sm text-muted-foreground">/month</span>
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Everything you need to publish your first services and handle
              booking requests.
            </p>
          </div>

          <ul className="space-y-3 px-5 py-5 sm:px-6">
            {freeFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-foreground"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                {feature}
              </li>
            ))}
          </ul>
        </section>

        <section
          className={cn(
            "relative overflow-hidden rounded-2xl border bg-card shadow-xs",
            isPremium
              ? "border-amber-300/70 ring-1 ring-amber-300/20 dark:border-amber-400/30"
              : "border-border/70"
          )}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-amber-100/70 blur-3xl dark:bg-amber-500/10"
          />

          <div className="border-b border-border/70 px-5 py-5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-foreground">
                <Crown className="size-5 text-amber-600 dark:text-amber-400" />
                Premium Plan
              </h2>
              {isPremium ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                  Current plan
                </span>
              ) : null}
            </div>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="font-serif text-4xl font-semibold text-foreground">
                ${PREMIUM_MONTHLY_PRICE}
              </span>
              <span className="text-sm text-muted-foreground">/month</span>
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Grow without limits and stand out with a premium badge on your
              vendor profile.
            </p>
          </div>

          <ul className="space-y-3 px-5 py-5 sm:px-6">
            {premiumFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 text-sm text-foreground"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="border-t border-border/70 px-5 py-4 sm:px-6">
            {isPremium ? (
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4" />
                Premium is active on your account.
              </p>
            ) : (
              <Button
                className="h-10 w-full rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
                disabled={isUpgrading}
                onClick={handleUpgrade}
              >
                {isUpgrading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )}
                {isUpgrading ? "Upgrading…" : "Upgrade to Premium"}
              </Button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
