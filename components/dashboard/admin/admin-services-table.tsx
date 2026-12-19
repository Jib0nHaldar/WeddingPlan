"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Loader2, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FilterSelect, SearchField } from "@/components/ui/filter-fields"
import { ServiceStatusBadge } from "@/components/services/service-status-badge"
import { serviceCategories } from "@/lib/service-categories"
import { formatCurrency } from "@/lib/format"
import type { AdminService } from "@/types/admin"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function AdminServicesTable({ services }: { services: AdminService[] }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [categoryFilter, setCategoryFilter] = React.useState("all")
  const [activeFilter, setActiveFilter] = React.useState("all")
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  )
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
      await apiFetch(`/admin/services/${serviceId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })
      setFeedback("Service status updated.")
      toast.success("Service status updated", {
        description: `Review status set to ${status}.`,
      })
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't update that service. Please try again."
      setFeedback(message)
      toast.error("Could not update service", { description: message })
    } finally {
      setPendingId(null)
    }
  }

  async function toggleActive(service: AdminService) {
    setPendingId(service.id)
    setFeedback(null)

    try {
      await apiFetch(`/admin/services/${service.id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !service.active }),
      })
      setFeedback(`Service ${service.active ? "deactivated" : "activated"}.`)
      toast.success(
        `Service ${service.active ? "deactivated" : "activated"}`,
        { description: service.name }
      )
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't update service availability. Please try again."
      setFeedback(message)
      toast.error("Could not update availability", { description: message })
    } finally {
      setPendingId(null)
    }
  }

  async function deleteService(service: AdminService) {
    setPendingId(service.id)
    setConfirmDeleteId(null)
    setFeedback(null)

    try {
      await apiFetch(`/admin/services/${service.id}`, { method: "DELETE" })
      setFeedback("Service deleted.")
      toast.success("Service deleted", { description: service.name })
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't delete that service. Please try again."
      setFeedback(message)
      toast.error("Could not delete service", { description: message })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sm:col-span-2 xl:col-span-1">
          <SearchField
            label="Search services"
            value={query}
            onValueChange={setQuery}
            placeholder="Name, vendor, location"
          />
        </div>
        <FilterSelect
          label="Review status"
          value={statusFilter}
          onValueChange={setStatusFilter}
          options={[
            { value: "all", label: "All statuses" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
        <FilterSelect
          label="Category"
          value={categoryFilter}
          onValueChange={setCategoryFilter}
          options={[
            { value: "all", label: "All categories" },
            ...serviceCategories,
          ]}
        />
        <FilterSelect
          label="Availability"
          value={activeFilter}
          onValueChange={setActiveFilter}
          options={[
            { value: "all", label: "All availability" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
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
                  <p className="font-medium">{formatCurrency(service.price)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {service.location || "No location provided"}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <ServiceStatusBadge status={service.status} />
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
                    {confirmDeleteId === service.id ? (
                      <>
                        <Button
                          type="button"
                          size="xs"
                          variant="destructive"
                          disabled={pendingId !== null}
                          onClick={() => void deleteService(service)}
                          className="rounded-full"
                        >
                          {pendingId === service.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : null}
                          Delete
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          disabled={pendingId !== null}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full"
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="destructive"
                        aria-label={`Delete ${service.name}`}
                        title="Delete service"
                        disabled={pendingId !== null}
                        onClick={() => setConfirmDeleteId(service.id)}
                        className="rounded-full"
                      >
                        {pendingId === service.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </Button>
                    )}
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
