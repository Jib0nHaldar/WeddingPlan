import Link from "next/link"
import {
  CalendarCheck,
  CalendarHeart,
  CheckCircle2,
  Clock3,
  Search,
  XCircle,
} from "lucide-react"

import { BookingRow } from "@/components/dashboard/customer/booking-row"
import { BookingStatCard } from "@/components/dashboard/customer/booking-stat-card"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { Button } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth-guard"
import { getCustomerBookings, summarizeBookings } from "@/lib/bookings"

export default async function CustomerOverviewPage() {
  const user = await getSessionUser()
  const bookings = await getCustomerBookings(user.id)
  const summary = summarizeBookings(bookings)
  const recentBookings = bookings.slice(0, 3)

  return (
    <DashboardPage
      title="Customer Overview"
      description="Track your booking requests and confirmed vendors at a glance."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <BookingStatCard
          label="Total booking requests"
          value={summary.total}
          icon={CalendarCheck}
          tone="brand"
        />
        <BookingStatCard
          label="Pending requests"
          value={summary.pending}
          icon={Clock3}
          tone="pending"
        />
        <BookingStatCard
          label="Accepted bookings"
          value={summary.accepted}
          icon={CheckCircle2}
          tone="accepted"
        />
        <BookingStatCard
          label="Declined requests"
          value={summary.declined}
          icon={XCircle}
          tone="declined"
        />
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Recent booking requests
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              The latest inquiries you sent to wedding vendors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              className="h-9 rounded-full px-4"
              nativeButton={false}
              render={<Link href="/dashboard/customer/bookings" />}
            >
              View all
            </Button>
            <Button
              className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
              nativeButton={false}
              render={<Link href="/services" />}
            >
              <Search className="size-4" />
              Browse services
            </Button>
          </div>
        </div>

        {recentBookings.length > 0 ? (
          <div className="divide-y divide-border/70">
            {recentBookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </div>
        ) : (
          <div className="px-5 py-6">
            <div className="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
                <CalendarHeart className="size-5" />
              </span>
              <p className="mt-3 font-serif text-lg font-semibold text-foreground">
                No booking requests yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
                Browse wedding services and send a request to a vendor — your
                inquiries and their responses will appear here.
              </p>
            </div>
          </div>
        )}
      </section>
    </DashboardPage>
  )
}
