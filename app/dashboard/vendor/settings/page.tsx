import { Settings } from "lucide-react"

import {
  DashboardEmptyState,
  DashboardPage,
} from "@/components/dashboard/dashboard-page"

export default function VendorSettingsPage() {
  return (
    <DashboardPage
      title="Profile Settings"
      description="Update your business details, password, and account preferences."
    >
      <DashboardEmptyState
        icon={Settings}
        title="Profile settings are coming soon"
        description="You will be able to update your vendor profile from this page."
      />
    </DashboardPage>
  )
}
