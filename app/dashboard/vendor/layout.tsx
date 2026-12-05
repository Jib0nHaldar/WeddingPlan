import { PortalShell } from "@/components/dashboard/portal-shell"
import { requireRole } from "@/lib/auth-guard"

export default async function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole("vendor")

  return <PortalShell role="vendor">{children}</PortalShell>
}
