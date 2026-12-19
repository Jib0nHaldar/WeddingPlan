"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
  TriangleAlert,
  User,
  X,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { DashboardStatCard } from "@/components/dashboard/stat-card"
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge"
import { Button } from "@/components/ui/button"
import { formatEventDate } from "@/lib/booking-format"
import { apiFetch } from "@/lib/api/client"
import type { BookingSummary, VendorBooking } from "@/types/bookings"
import { cn } from "@/lib/utils"

function summarize(bookings: VendorBooking[]): BookingSummary {
  return bookings.reduce<BookingSummary>(
    (summary, booking) => {
      summary.total += 1
      summary[booking.status] += 1
      return summary
    },
    { total: 0, pending: 0, accepted: 0, rejected: 0, cancelled: 0 }
  )
}

export function VendorBookingRequests({
  bookings,
}: {
  bookings: VendorBooking[]
}) {
  const router = useRouter()
  const [items, setItems] = React.useState(bookings)
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const summary = summarize(items)

  const ordered = React.useMemo(
    () =>
      [...items].sort((a, b) => {
        if (a.status === "pending" && b.status !== "pending") {
          return -1
        }

        if (a.status !== "pending" && b.status === "pending") {
          return 1
        }

        return 0
      }),
    [items]
  )

  async function handleRespond(
    booking: VendorBooking,
    decision: "accepted" | "rejected"
  ) {
    if (pendingId) {
      return
    }

    setPendingId(booking.id)
    setError(null)

    try {
      await apiFetch(`/bookings/${booking.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: decision }),
      })

      setItems((current) =>
        current.map((item) =>
          item.id === booking.id ? { ...item, status: decision } : item
        )
      )
      toast.success(
        decision === "accepted"
          ? "Booking request accepted"
          : "Booking request rejected",
        { description: `${booking.customerName} · ${booking.serviceTitle}` }
      )
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We couldn't update that request. Please try again."
      setError(message)
      toast.error("Could not update request", { description: message })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total requests"
          value={summary.total}
          icon={CalendarCheck}
          tone="brand"
        />
        <DashboardStatCard
          label="Pending review"
          value={summary.pending}
          icon={Clock3}
          tone="pending"
        />
        <DashboardStatCard
          label="Accepted"
          value={summary.accepted}
          icon={CheckCircle2}
          tone="accepted"
        />
        <DashboardStatCard
          label="Rejected"
          value={summary.rejected}
          icon={XCircle}
          tone="declined"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs leading-5 text-destructive"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}

      {ordered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
            <Inbox className="size-5" />
          </span>
          <p className="mt-4 font-serif text-lg font-semibold text-foreground">
            No booking requests yet
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
            When a couple requests one of your services, their details and
            message will appear here for you to review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {ordered.map((booking) => {
            const eventDate = formatEventDate(booking.eventDate)
            const requestedOn = formatEventDate(booking.createdAt)
            const isPending = booking.status === "pending"
            const isProcessing = pendingId === booking.id
            const isBusy = pendingId !== null

            return (
              <article
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-brand uppercase">
                      Booking request
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-foreground">
                      {booking.serviceTitle}
                    </h2>
                    {requestedOn ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Requested {requestedOn}
                      </p>
                    ) : null}
                  </div>

                  <BookingStatusBadge status={booking.status} />
                </div>

                <div className="grid gap-5 px-5 py-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Customer
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                      <User className="size-4 shrink-0 text-muted-foreground" />
                      {booking.customerName}
                    </p>
                    <div className="mt-1.5 space-y-1 text-xs text-muted-foreground">
                      {booking.customerEmail ? (
                        <p className="flex items-center gap-2">
                          <Mail className="size-3.5 shrink-0" />
                          <a
                            href={`mailto:${booking.customerEmail}`}
                            className="truncate hover:text-foreground hover:underline"
                          >
                            {booking.customerEmail}
                          </a>
                        </p>
                      ) : null}
                      {booking.customerPhone ? (
                        <p className="flex items-center gap-2">
                          <Phone className="size-3.5 shrink-0" />
                          <a
                            href={`tel:${booking.customerPhone}`}
                            className="hover:text-foreground hover:underline"
                          >
                            {booking.customerPhone}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Event
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                      <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
                      {eventDate ?? "Date not set"}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      {booking.eventLocation || "Location not set"}
                    </p>
                  </div>

                  {booking.message ? (
                    <div className="rounded-xl border border-border/70 bg-muted/30 px-4 py-3 sm:col-span-2">
                      <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        Customer message
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-foreground">
                        {booking.message}
                      </p>
                    </div>
                  ) : null}
                </div>

                {isPending ? (
                  <div className="flex flex-col gap-2 border-t border-border/70 bg-muted/20 px-5 py-3 sm:flex-row sm:items-center sm:justify-end">
                    <p className="mr-auto flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock3 className="size-3.5 shrink-0" />
                      Waiting for your response
                    </p>
                    <Button
                      variant="destructive"
                      className="h-9 rounded-full px-4"
                      disabled={isBusy}
                      onClick={() => handleRespond(booking, "rejected")}
                    >
                      {isProcessing ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <X className="size-4" />
                      )}
                      Reject
                    </Button>
                    <Button
                      className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
                      disabled={isBusy}
                      onClick={() => handleRespond(booking, "accepted")}
                    >
                      {isProcessing ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Check className="size-4" />
                      )}
                      Accept request
                    </Button>
                  </div>
                ) : (
                  <p
                    className={cn(
                      "border-t border-border/70 px-5 py-3 text-xs",
                      booking.status === "accepted"
                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-300"
                    )}
                  >
                    {booking.status === "accepted"
                      ? "You accepted this request. The customer can now see your confirmation."
                      : booking.status === "cancelled"
                        ? "This request was cancelled by the customer."
                        : "You rejected this request. Processed requests cannot be changed."}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
