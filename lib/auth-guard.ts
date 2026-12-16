import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/roles"
import { isUserBlocked } from "@/lib/user-status"
import type { AppRole } from "@/types/app"

export async function getSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  if (await isUserBlocked(session.user.id)) {
    redirect("/account-blocked")
  }

  return session.user
}

export async function getSessionRole() {
  const user = await getSessionUser()

  return normalizeRole(user.role)
}

export async function requireRole(role: AppRole) {
  const currentRole = await getSessionRole()

  if (currentRole !== role) {
    redirect(`/dashboard/${currentRole}`)
  }

  return currentRole
}
