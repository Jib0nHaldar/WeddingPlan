import { ReceiptText } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function AdminTransactionsPage() {
  return (
    <DashboardPage
      title="Transactions"
      description="Track subscription and booking payments across the platform."
    >
      <DashboardEmptyState
        icon={ReceiptText}
        title="No transactions yet"
        description="Payments made on WeddingPlan will appear here."
      />
    </DashboardPage>
  )
}
