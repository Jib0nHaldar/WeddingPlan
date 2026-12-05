import { Users } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function AdminUsersPage() {
  return (
    <DashboardPage
      title="Manage Users"
      description="Review customer, vendor, and admin accounts."
    >
      <DashboardEmptyState
        icon={Users}
        title="No users to manage yet"
        description="Customer and vendor accounts will be listed here."
      />
    </DashboardPage>
  )
}
