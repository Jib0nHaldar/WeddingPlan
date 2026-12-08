import { DashboardPage } from "@/components/dashboard/dashboard-page"
import {
  ProfileSettingsForm,
  type ProfileSettingsUser,
} from "@/components/dashboard/profile-settings-form"
import { getSessionUser } from "@/lib/auth-guard"

export default async function AdminSettingsPage() {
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
      title="Admin Profile Settings"
      description="Update your name, contact details, and profile photo."
    >
      <ProfileSettingsForm role="admin" user={profile} />
    </DashboardPage>
  )
}
