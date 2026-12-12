import { notFound } from "next/navigation"

import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { ServiceForm } from "@/components/dashboard/vendor/service-form"
import { getSessionUser } from "@/lib/auth-guard"
import { getVendorService } from "@/lib/services"

export default async function EditVendorServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getSessionUser()
  const { id } = await params
  const service = await getVendorService(user.id, id)

  if (!service) {
    notFound()
  }

  return (
    <DashboardPage
      title="Edit Wedding Service"
      description="Update the details couples see. Changes are reviewed before they go live again."
    >
      <ServiceForm mode="edit" service={service} />
    </DashboardPage>
  )
}
