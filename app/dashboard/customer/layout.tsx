import { PortalShell } from "@/components/dashboard/portal-shell"
import { requireRole } from "@/lib/auth-guard"

export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("customer")

  return <PortalShell role="customer">{children}</PortalShell>
}
