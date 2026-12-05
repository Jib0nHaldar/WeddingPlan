import { redirect } from "next/navigation"

import { getSessionRole } from "@/lib/auth-guard"

export default async function DashboardPage() {
  const role = await getSessionRole()
  redirect(`/dashboard/${role}`)
}
