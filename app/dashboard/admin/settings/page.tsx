import { Settings } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function AdminSettingsPage() {
  return (
    <DashboardPage
      title="Profile Settings"
      description="Update your admin profile, password, and account preferences."
    >
      <DashboardEmptyState
        icon={Settings}
        title="Profile settings are coming soon"
        description="You will be able to update your admin account details from this page."
      />
    </DashboardPage>
  )
}
