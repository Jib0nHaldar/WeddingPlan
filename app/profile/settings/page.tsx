import { redirect } from "next/navigation"

import { getSessionRole } from "@/lib/auth-guard"

export default async function ProfileSettingsPage() {
  const role = await getSessionRole()

  redirect(`/dashboard/${role}/settings`)
}
