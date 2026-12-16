import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form"
import { getSessionUser } from "@/lib/auth-guard"
import type { ProfileSettingsUser } from "@/types/profile"

export default async function CustomerSettingsPage() {
  const user = await getSessionUser()

  const profile: ProfileSettingsUser = {
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    phone: user.phone ?? null,
    city: user.city ?? null,
    bio: user.bio ?? null,
    businessName: user.businessName ?? null,
    weddingDate: user.weddingDate ?? null,
  }

  return (
    <DashboardPage
      title="Customer Profile Settings"
      description="Update your name, contact details, and wedding plans."
    >
      <ProfileSettingsForm role="customer" user={profile} />
    </DashboardPage>
  )
}
