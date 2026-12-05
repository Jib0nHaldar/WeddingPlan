import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { normalizeRole, type AppRole } from "@/lib/roles"

export async function getSessionRole() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  return normalizeRole(session.user.role)
}

export async function requireRole(role: AppRole) {
  const currentRole = await getSessionRole()

  if (currentRole !== role) {
    redirect(`/dashboard/${currentRole}`)
  }

  return currentRole
}
