"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Loader2, Search, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { serviceCategories } from "@/lib/service-categories"
import type { AdminService } from "@/lib/admin-data"
import {
  deleteAdminServiceAction,
  setAdminServiceActiveAction,
  setAdminServiceStatusAction,
} from "@/lib/admin-actions"
import { cn } from "@/lib/utils"

const statusStyles = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-destructive/10 text-destructive",
} as const

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price)
}

export function AdminServicesTable({ services }: { services: AdminService[] }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [categoryFilter, setCategoryFilter] = React.useState("all")
  const [activeFilter, setActiveFilter] = React.useState("all")
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<string | null>(null)

  const filteredServices = React.useMemo(() => {
    const search = query.trim().toLowerCase()

    return services.filter((service) => {
      const matchesSearch =
        !search ||
        service.name.toLowerCase().includes(search) ||
        service.vendorName.toLowerCase().includes(search) ||
        service.location.toLowerCase().includes(search)
      const matchesStatus =
        statusFilter === "all" || service.status === statusFilter
      const matchesCategory =
        categoryFilter === "all" || service.category === categoryFilter
      const matchesActive =
        activeFilter === "all" ||
        (activeFilter === "active" ? service.active : !service.active)

      return matchesSearch && matchesStatus && matchesCategory && matchesActive
    })
  }, [activeFilter, categoryFilter, query, services, statusFilter])

  async function updateStatus(
    serviceId: string,
    status: AdminService["status"]
  ) {
    setPendingId(serviceId)
    setFeedback(null)

    try {
      const result = await setAdminServiceStatusAction({ serviceId, status })
      if (!result.ok) {
        setFeedback(result.error)
        return
      }
      setFeedback("Service status updated.")
      router.refresh()
    } catch {
      setFeedback("We couldn't update that service. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  async function toggleActive(service: AdminService) {
    setPendingId(service.id)
    setFeedback(null)

    try {
      const result = await setAdminServiceActiveAction({
        serviceId: service.id,
        active: !service.active,
      })
      if (!result.ok) {
        setFeedback(result.error)
        return
      }
      setFeedback(`Service ${service.active ? "deactivated" : "activated"}.`)
      router.refresh()
    } catch {
      setFeedback("We couldn't update service availability. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  async function deleteService(service: AdminService) {
    if (!window.confirm(`Permanently delete “${service.name}”?`)) return

    setPendingId(service.id)
    setFeedback(null)

    try {
      const result = await deleteAdminServiceAction(service.id)
      if (!result.ok) {
        setFeedback(result.error)
        return
      }
      setFeedback("Service deleted.")
      router.refresh()
    } catch {
      setFeedback("We couldn't delete that service. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="grid gap-1.5 sm:col-span-2 xl:col-span-1">
          <span className="text-xs font-medium">Search services</span>
          <span className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, vendor, location"
              className="h-9 rounded-xl pl-9"
              type="search"
            />
          </span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Review status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Category</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All categories</option>
            {serviceCategories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Availability</span>
          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All availability</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span aria-live="polite">
          {filteredServices.length} of {services.length} services
        </span>
        {feedback ? <span role="status">{feedback}</span> : null}
      </div>

      <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70 bg-card">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Vendor</th>
              <th className="px-4 py-3 font-medium">Price / Location</th>
              <th className="px-4 py-3 font-medium">Review</th>
              <th className="px-4 py-3 font-medium">Availability</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filteredServices.map((service) => (
              <tr key={service.id} className="align-top">
                <td className="max-w-[22rem] px-4 py-3.5">
                  <div className="flex gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={service.images[0] || "/wedding-venue.jpg"}
                        alt={service.images[0] ? service.name : ""}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{service.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {service.categoryLabel}
                      </p>
                      {service.description ? (
                        <details className="mt-1 text-xs">
                          <summary className="cursor-pointer text-brand hover:underline">
                            Description
                          </summary>
                          <p className="mt-1 max-w-sm leading-5 whitespace-pre-wrap text-muted-foreground">
                            {service.description}
                          </p>
                        </details>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{service.vendorName}</p>
                  <p className="mt-1 text-[0.68rem] text-muted-foreground">
                    {service.vendorId}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{formatPrice(service.price)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {service.location || "No location provided"}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize",
                      statusStyles[service.status]
                    )}
                  >
                    {service.status}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  {service.status === "approved" ? (
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          service.active
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-muted-foreground"
                        )}
                      >
                        {service.active ? "Active" : "Inactive"}
                      </span>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        disabled={pendingId !== null}
                        onClick={() => void toggleActive(service)}
                        className="rounded-full"
                      >
                        {service.active ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Not published
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <select
                      aria-label={`Set review status for ${service.name}`}
                      value={service.status}
                      disabled={pendingId !== null}
                      onChange={(event) =>
                        void updateStatus(
                          service.id,
                          event.target.value as AdminService["status"]
                        )
                      }
                      className="h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approve / Approved</option>
                      <option value="rejected">Reject / Rejected</option>
                    </select>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="destructive"
                      aria-label={`Delete ${service.name}`}
                      title="Delete service"
                      disabled={pendingId !== null}
                      onClick={() => void deleteService(service)}
                      className="rounded-full"
                    >
                      {pendingId === service.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredServices.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  {services.length === 0
                    ? "No vendor services have been submitted yet."
                    : "No services match your search and filters."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Only approved and active services appear in the public directory.
      </p>
    </div>
  )
}
