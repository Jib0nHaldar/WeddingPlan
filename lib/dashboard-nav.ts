import {
  Briefcase,
  CalendarCheck,
  CirclePlus,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  ReceiptText,
  Settings,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { AppRole } from "@/lib/roles"

export type DashboardNavItem = {
  label: string
  href: string
  icon: LucideIcon
}

export const dashboardNav: Record<
  AppRole,
  { portalTitle: string; items: DashboardNavItem[] }
> = {
  customer: {
    portalTitle: "Customer Portal",
    items: [
      { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
      {
        label: "My Bookings",
        href: "/dashboard/customer/bookings",
        icon: CalendarCheck,
      },
      {
        label: "Profile Settings",
        href: "/dashboard/customer/settings",
        icon: Settings,
      },
    ],
  },
  vendor: {
    portalTitle: "Vendor Portal",
    items: [
      { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
      {
        label: "My Services",
        href: "/dashboard/vendor/services",
        icon: Briefcase,
      },
      {
        label: "Add Service",
        href: "/dashboard/vendor/services/new",
        icon: CirclePlus,
      },
      {
        label: "Booking Requests",
        href: "/dashboard/vendor/bookings",
        icon: ClipboardList,
      },
      {
        label: "Subscription",
        href: "/dashboard/vendor/subscription",
        icon: CreditCard,
      },
      {
        label: "Profile Settings",
        href: "/dashboard/vendor/settings",
        icon: Settings,
      },
    ],
  },
  admin: {
    portalTitle: "Admin Portal",
    items: [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
      {
        label: "Manage Services",
        href: "/dashboard/admin/services",
        icon: LayoutGrid,
      },
      {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: ReceiptText,
      },
      {
        label: "Profile Settings",
        href: "/dashboard/admin/settings",
        icon: Settings,
      },
    ],
  },
}
