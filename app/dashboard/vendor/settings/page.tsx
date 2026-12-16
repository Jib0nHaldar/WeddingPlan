import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form"
import { getSessionUser } from "@/lib/auth-guard"
import type { ProfileSettingsUser } from "@/types/profile"

export default async function VendorSettingsPage() {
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
    vendorPlan: user.vendorPlan ?? null,
  }

  return (
    <DashboardPage
      title="Vendor Profile Settings"
      description="Update your studio name, bio, location, and profile photo."
    >
      <ProfileSettingsForm role="vendor" user={profile} />
    </DashboardPage>
  )
}
