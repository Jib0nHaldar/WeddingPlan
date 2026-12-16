import { AdminUsersTable } from "@/components/dashboard/admin/admin-users-table"
import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { getAdminUsers } from "@/lib/admin-data"

export default async function AdminUsersPage() {
  const users = await getAdminUsers()

  return (
    <DashboardPage
      title="Manage Users"
      description="Review customer, vendor, and admin accounts."
    >
      <AdminUsersTable users={users} />
    </DashboardPage>
  )
}
