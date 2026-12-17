import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { PaymentStatus } from "@/components/dashboard/vendor/payment-status"

export default async function VendorPaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const params = await searchParams
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id ?? ""

  return (
    <DashboardPage
      title="Payment Success"
      description="Your Premium upgrade is activated only after Stripe confirms the payment."
    >
      <PaymentStatus sessionId={sessionId} />
    </DashboardPage>
  )
}
