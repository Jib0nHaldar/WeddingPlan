import Link from "next/link"
import {
  Briefcase,
  CreditCard,
  Clock3,
  Users,
  UserRound,
  Store,
} from "lucide-react"

import { BookingStatCard } from "@/components/dashboard/customer/booking-stat-card"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { Button } from "@/components/ui/button"
import { getAdminDashboardStats } from "@/lib/admin-data"

export default async function AdminOverviewPage() {
  const stats = await getAdminDashboardStats()

  return (
    <DashboardPage
      title="Overview"
      description="A quick view of activity across the WeddingPlan marketplace."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <BookingStatCard
          label="Total registered users"
          value={stats.totalUsers}
          icon={Users}
          tone="brand"
        />
        <BookingStatCard
          label="Total vendors"
          value={stats.totalVendors}
          icon={Store}
          tone="accepted"
        />
        <BookingStatCard
          label="Total customers"
          value={stats.totalCustomers}
          icon={UserRound}
          tone="brand"
        />
        <BookingStatCard
          label="Total services"
          value={stats.totalServices}
          icon={Briefcase}
          tone="brand"
        />
        <BookingStatCard
          label="Pending services"
          value={stats.pendingServices}
          icon={Clock3}
          tone="pending"
        />
        <BookingStatCard
          label="Total transactions"
          value={stats.totalTransactions}
          icon={CreditCard}
          tone="brand"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          className="rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
          nativeButton={false}
          render={<Link href="/dashboard/admin/services" />}
        >
          Review services
        </Button>
        <Button
          variant="outline"
          className="rounded-full"
          nativeButton={false}
          render={<Link href="/dashboard/admin/users" />}
        >
          Manage users
        </Button>
      </div>
    </DashboardPage>
  )
}
