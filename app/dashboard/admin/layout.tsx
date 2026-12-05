import { PortalShell } from "@/components/dashboard/portal-shell"
import { requireRole } from "@/lib/auth-guard"

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("admin")

  return <PortalShell role="admin">{children}</PortalShell>
}
