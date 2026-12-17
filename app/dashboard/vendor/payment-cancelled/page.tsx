import Link from "next/link"
import { XCircle } from "lucide-react"

import { DashboardPage } from "@/components/dashboard/dashboard-page"
import { Button } from "@/components/ui/button"

export default function VendorPaymentCancelledPage() {
  return (
    <DashboardPage
      title="Payment Cancelled"
      description="No charge was made and your current plan stays the same."
    >
      <section className="mx-auto w-full max-w-xl rounded-2xl border border-border/70 bg-card p-7 text-center shadow-xs sm:p-9">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <XCircle className="size-6" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-semibold">
          Checkout was cancelled
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your subscription was not changed. You can upgrade to Premium anytime
          from the subscription page.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button
            className="h-10 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            Back to subscription
          </Button>
          <Button
            variant="outline"
            className="h-10 rounded-full px-5"
            nativeButton={false}
            render={<Link href="/dashboard/vendor" />}
          >
            Go to dashboard
          </Button>
        </div>
      </section>
    </DashboardPage>
  )
}
