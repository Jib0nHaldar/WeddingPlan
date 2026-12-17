import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form"
import { getSessionUser } from "@/lib/auth-guard"
import { resolveUserVendorPlan } from "@/lib/vendor-plan"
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
    vendorPlan: resolveUserVendorPlan(user),
  }

  return (
    <DashboardPage
      title="Vendor Profile Settings"
      description="Update your studio name and profile photo. Role and subscription status are managed securely by the platform."
    >
      <ProfileSettingsForm role="vendor" user={profile} />
    </DashboardPage>
  )
}
