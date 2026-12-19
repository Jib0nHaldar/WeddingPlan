"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  CalendarDays,
  ImageOff,
  Loader2,
  MapPin,
  MessageSquare,
  XCircle,
} from "lucide-react"

import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge"
import { Button } from "@/components/ui/button"
import { formatEventDate } from "@/lib/booking-format"
import { apiFetch } from "@/lib/api/client"
import { toast } from "sonner"
import type { CustomerBooking } from "@/types/bookings"
import type { BookingStatus } from "@/types/bookings"
import { cn } from "@/lib/utils"

export function BookingRow({
  booking,
  className,
}: {
  booking: CustomerBooking
  className?: string
}) {
  const router = useRouter()
  const [overrideStatus, setOverrideStatus] = React.useState<BookingStatus | null>(null)
  const [confirmingCancel, setConfirmingCancel] = React.useState(false)
  const [isCancelling, setIsCancelling] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const status = overrideStatus ?? booking.status
  const eventDate = formatEventDate(booking.eventDate)
  const requestedOn = formatEventDate(booking.createdAt)
  const canCancel = status === "pending"

  async function handleCancel() {
    if (isCancelling || status !== "pending") return

    setConfirmingCancel(false)
    setIsCancelling(true)
    setError(null)

    try {
      await apiFetch(`/bookings/${booking.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      })
      setOverrideStatus("cancelled")
      toast.success("Booking request cancelled", {
        description: booking.serviceTitle,
      })
      router.refresh()
    } catch (cancelError) {
      const message =
        cancelError instanceof Error
          ? cancelError.message
          : "We couldn't cancel that booking. Please try again."
      setError(message)
      toast.error("Could not cancel booking", { description: message })
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <article
      className={cn(
        "flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
          {booking.serviceImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={booking.serviceImage}
              alt={booking.serviceTitle}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {booking.serviceTitle}
            </p>
            <BookingStatusBadge status={status} />
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {booking.vendorName}
            {requestedOn ? ` · Requested ${requestedOn}` : null}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5 shrink-0" />
              {eventDate ?? "Date not set"}
            </span>
            {booking.eventLocation ? (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5 shrink-0" />
                {booking.eventLocation}
              </span>
            ) : null}
          </p>

          <details className="mt-2 text-xs">
            <summary className="cursor-pointer font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              View details
            </summary>
            <div className="mt-2 space-y-1.5 rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5 text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">Vendor:</span>{" "}
                {booking.vendorName}
              </p>
              <p>
                <span className="font-medium text-foreground">Event:</span>{" "}
                {eventDate ?? "Date not set"}
                {booking.eventLocation ? ` · ${booking.eventLocation}` : ""}
              </p>
              {booking.message ? (
                <p className="flex items-start gap-1.5">
                  <MessageSquare className="mt-0.5 size-3.5 shrink-0" />
                  <span>{booking.message}</span>
                </p>
              ) : null}
              {booking.serviceId ? (
                <Link
                  href={`/services/${booking.serviceId}`}
                  className="inline-flex font-medium text-brand hover:underline"
                >
                  View service
                </Link>
              ) : null}
            </div>
          </details>

          {error ? (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      {canCancel ? (
        confirmingCancel ? (
          <div className="flex shrink-0 items-center gap-2 self-start">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isCancelling}
              onClick={() => void handleCancel()}
              className="h-8 rounded-full px-3 text-xs"
            >
              {isCancelling ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              Confirm cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCancelling}
              onClick={() => setConfirmingCancel(false)}
              className="h-8 rounded-full px-3 text-xs"
            >
              Keep
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isCancelling}
            onClick={() => setConfirmingCancel(true)}
            className="h-8 shrink-0 self-start rounded-full px-3 text-xs"
          >
            {isCancelling ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <XCircle className="size-3.5" />
            )}
            {isCancelling ? "Cancelling…" : "Cancel request"}
          </Button>
        )
      ) : null}
    </article>
  )
}
