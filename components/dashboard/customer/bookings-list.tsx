"use client"

import * as React from "react"
import Link from "next/link"
import { CalendarHeart, Search } from "lucide-react"

import { BookingRow } from "@/components/dashboard/customer/booking-row"
import { Button } from "@/components/ui/button"
import { bookingStatusLabels } from "@/lib/booking-format"
import type {
  BookingStatus,
  BookingSummary,
  CustomerBooking,
} from "@/types/bookings"
import { cn } from "@/lib/utils"

type BookingFilter = "all" | BookingStatus

const filterLabels: Record<BookingFilter, string> = {
  all: "All requests",
  pending: bookingStatusLabels.pending,
  accepted: bookingStatusLabels.accepted,
  rejected: bookingStatusLabels.rejected,
  cancelled: bookingStatusLabels.cancelled,
}

const filters: BookingFilter[] = [
  "all",
  "pending",
  "accepted",
  "rejected",
  "cancelled",
]

export function CustomerBookingsList({
  bookings,
  summary,
}: {
  bookings: CustomerBooking[]
  summary: BookingSummary
}) {
  const [filter, setFilter] = React.useState<BookingFilter>("all")

  const visibleBookings =
    filter === "all"
      ? bookings
      : bookings.filter((booking) => booking.status === filter)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((value) => {
          const active = filter === value
          const count = value === "all" ? summary.total : summary[value]

          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={active}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active
                  ? "bg-brand text-brand-foreground shadow-sm"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {filterLabels[value]}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[0.7rem] tabular-nums",
                  active
                    ? "bg-white/20 text-brand-foreground"
                    : "bg-background/80 text-muted-foreground"
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
            <CalendarHeart className="size-5" />
          </span>
          <p className="mt-4 font-serif text-lg font-semibold text-foreground">
            No booking requests yet
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
            When you send a booking request to a vendor, it will show up here so
            you can track every response in one place.
          </p>
          <Button
            className="mt-5 h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/services" />}
          >
            <Search className="size-4" />
            Browse wedding services
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
          {visibleBookings.length > 0 ? (
            <div className="divide-y divide-border/70">
              {visibleBookings.map((booking) => (
                <BookingRow key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No {filterLabels[filter].toLowerCase()} right now.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
