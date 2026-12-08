import { DashboardPage } from "@/components/dashboard/dashboard-page"
import {
  ProfileSettingsForm,
  type CustomerProfile,
} from "@/components/dashboard/customer/profile-settings-form"
import { getSessionUser } from "@/lib/auth-guard"

export default async function CustomerSettingsPage() {
  const user = await getSessionUser()

  const profile: CustomerProfile = {
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    phone: user.phone ?? null,
    city: user.city ?? null,
    weddingDate: user.weddingDate ?? null,
    bio: user.bio ?? null,
  }

  return (
    <DashboardPage
      title="Profile Settings"
      description="Keep your contact details and wedding plans up to date."
    >
      <ProfileSettingsForm user={profile} />
    </DashboardPage>
  )
}
