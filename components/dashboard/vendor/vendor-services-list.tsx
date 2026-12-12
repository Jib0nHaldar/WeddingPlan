"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CirclePlus,
  ImageOff,
  MapPin,
  Pencil,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import type {
  VendorServiceStatus,
  VendorServiceSummary,
} from "@/lib/services"
import { cn } from "@/lib/utils"
import {
  deleteVendorServiceAction,
  setVendorServiceActiveAction,
} from "@/lib/vendor-service-actions"
import {
  activeServiceLimit,
  FREE_ACTIVE_SERVICE_LIMIT,
  type VendorPlan,
} from "@/lib/vendor-plan"

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const statusLabels: Record<VendorServiceStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const statusStyles: Record<VendorServiceStatus, string> = {
  pending:
    "bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25",
  approved:
    "bg-emerald-100 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25",
  rejected:
    "bg-rose-100 text-rose-800 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25",
}

export function VendorServicesList({
  services,
  plan,
}: {
  services: VendorServiceSummary[]
  plan: VendorPlan
}) {
  const router = useRouter()
  const [items, setItems] = React.useState(services)
  const [pendingToggle, setPendingToggle] = React.useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = React.useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const activeCount = items.filter((service) => service.active).length
  const limit = activeServiceLimit(plan)
  const atLimit = limit !== null && activeCount >= limit

  async function handleToggle(service: VendorServiceSummary) {
    if (pendingToggle) {
      return
    }

    setPendingToggle(service.id)
    setError(null)

    try {
      const nextActive = !service.active
      const result = await setVendorServiceActiveAction({
        serviceId: service.id,
        active: nextActive,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      setItems((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, active: nextActive } : item
        )
      )
      router.refresh()
    } catch {
      setError("We couldn't update availability. Please try again.")
    } finally {
      setPendingToggle(null)
    }
  }

  async function handleDelete(service: VendorServiceSummary) {
    if (pendingDelete) {
      return
    }

    setPendingDelete(service.id)
    setError(null)

    try {
      const result = await deleteVendorServiceAction(service.id)

      if (!result.ok) {
        setError(result.error)
        return
      }

      setItems((current) => current.filter((item) => item.id !== service.id))
      setConfirmDelete(null)
      router.refresh()
    } catch {
      setError("We couldn't delete that service. Please try again.")
    } finally {
      setPendingDelete(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">
            {items.length} {items.length === 1 ? "service" : "services"}{" "}
            submitted
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {limit === null
              ? `${activeCount} active · Unlimited on Premium`
              : `${activeCount} of ${limit} active services used on the Free Plan`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {atLimit ? (
            <Button
              variant="outline"
              className="h-9 rounded-full px-4"
              nativeButton={false}
              render={<Link href="/dashboard/vendor/subscription" />}
            >
              <Sparkles className="size-4" />
              Upgrade for more
            </Button>
          ) : null}
          <Button
            className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/services/new" />}
          >
            <CirclePlus className="size-4" />
            Add New Service
          </Button>
        </div>
      </div>

      {atLimit ? (
        <p className="flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          You have reached the {FREE_ACTIVE_SERVICE_LIMIT}-service limit on the
          Free Plan. Deactivate a listing to free a slot, or upgrade to Premium
          for unlimited services.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs leading-5 text-destructive"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="divide-y divide-border/70">
          {items.map((service) => {
            const isToggling = pendingToggle === service.id
            const isDeleting = pendingDelete === service.id
            const isConfirming = confirmDelete === service.id

            return (
              <article
                key={service.id}
                className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
              >
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
                  {service.images[0] ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={service.images[0]}
                      alt={service.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageOff className="size-6" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-serif text-lg font-semibold text-foreground">
                      {service.name}
                    </h2>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[0.65rem] font-medium ring-1 ring-inset",
                        statusStyles[service.status]
                      )}
                    >
                      {statusLabels[service.status]}
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    {service.categoryLabel} · From{" "}
                    {priceFormatter.format(service.price)}
                  </p>
                  <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {service.location || "Location not set"}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Switch
                      checked={service.active}
                      size="sm"
                      disabled={isToggling || isDeleting}
                      aria-label={`Set ${service.name} ${
                        service.active ? "inactive" : "active"
                      }`}
                      onCheckedChange={() => handleToggle(service)}
                    />
                    {service.active ? "Active" : "Inactive"}
                  </label>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${service.name}`}
                      title="Edit service"
                      nativeButton={false}
                      render={
                        <Link
                          href={`/dashboard/vendor/services/${service.id}/edit`}
                        />
                      }
                    >
                      <Pencil className="size-3.5" />
                    </Button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="destructive"
                          size="xs"
                          disabled={isDeleting}
                          onClick={() => handleDelete(service)}
                        >
                          {isDeleting ? "Deleting…" : "Confirm"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          disabled={isDeleting}
                          onClick={() => setConfirmDelete(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${service.name}`}
                        title="Delete service"
                        disabled={isDeleting}
                        onClick={() => {
                          setError(null)
                          setConfirmDelete(service.id)
                        }}
                      >
                        <Trash2 className="size-3.5 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
