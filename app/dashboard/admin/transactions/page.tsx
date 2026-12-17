import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { AdminTransactionsTable } from "@/components/dashboard/admin/admin-transactions-table"
import { getAdminTransactions } from "@/lib/admin-data"

export default async function AdminTransactionsPage() {
  const transactions = await getAdminTransactions()

  return (
    <DashboardPage
      title="Transactions"
      description="Track Premium subscription payments across WedPlan. Records are read-only."
    >
      <AdminTransactionsTable transactions={transactions} />
    </DashboardPage>
  )
}
