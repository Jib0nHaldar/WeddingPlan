import { Settings } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function CustomerSettingsPage() {
  return (
    <DashboardPage
      title="Profile Settings"
      description="Update your personal details, password, and account preferences."
    >
      <DashboardEmptyState
        icon={Settings}
        title="Profile settings are coming soon"
        description="You will be able to update your account details from this page."
      />
    </DashboardPage>
  )
}
