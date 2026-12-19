"use client"

import * as React from "react"
import Link from "next/link"
import {
  CheckCircle2,
  Clock3,
  Loader2,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api/client"

type StatusResponse = {
  plan: "free" | "premium"
  transactionStatus: string | null
}

const POLL_INTERVAL_MS = 2500
const MAX_ATTEMPTS = 24

export function PaymentStatus({ sessionId }: { sessionId: string }) {
  const [state, setState] = React.useState<
    "polling" | "premium" | "pending" | "error"
  >("polling")
  const [message, setMessage] = React.useState<string | null>(null)
  const attemptsRef = React.useRef(0)
  const notifiedRef = React.useRef(false)

  React.useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    async function checkStatus() {
      try {
        const query = sessionId
          ? `?session_id=${encodeURIComponent(sessionId)}`
          : ""
        const result = await apiFetch<StatusResponse>(`/stripe/status${query}`)

        if (cancelled) return

        if (result.plan === "premium") {
          setState("premium")
          if (!notifiedRef.current) {
            notifiedRef.current = true
            toast.success("Premium is now active", {
              description: "Your payment was verified by Stripe.",
            })
          }
          return
        }

        if (result.transactionStatus === "failed") {
          const failureMessage =
            "Your payment did not complete. You can return to the subscription page and try again."
          setState("error")
          setMessage(failureMessage)
          if (!notifiedRef.current) {
            notifiedRef.current = true
            toast.error("Payment failed", { description: failureMessage })
          }
          return
        }

        attemptsRef.current += 1
        if (attemptsRef.current >= MAX_ATTEMPTS) {
          setState("pending")
          return
        }

        timer = setTimeout(checkStatus, POLL_INTERVAL_MS)
      } catch (error) {
        if (cancelled) return
        attemptsRef.current += 1
        if (attemptsRef.current >= MAX_ATTEMPTS) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "We couldn't confirm your payment status."
          setState("error")
          setMessage(errorMessage)
          if (!notifiedRef.current) {
            notifiedRef.current = true
            toast.error("Could not confirm payment", {
              description: errorMessage,
            })
          }
          return
        }
        timer = setTimeout(checkStatus, POLL_INTERVAL_MS)
      }
    }

    void checkStatus()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [sessionId])

  return (
    <section className="mx-auto w-full max-w-xl rounded-2xl border border-border/70 bg-card p-7 text-center shadow-xs sm:p-9">
      {state === "polling" ? (
        <>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
            <Loader2 className="size-6 animate-spin" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            Confirming your payment
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We&apos;re waiting for Stripe to confirm your subscription. This page
            updates automatically — please don&apos;t close it.
          </p>
        </>
      ) : null}

      {state === "premium" ? (
        <>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-6" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            Premium is now active
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your payment was verified and your vendor account has been upgraded
            to the Premium Plan with unlimited active services.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button
              className="h-10 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
              nativeButton={false}
              render={<Link href="/dashboard/vendor" />}
            >
              Go to dashboard
            </Button>
            <Button
              variant="outline"
              className="h-10 rounded-full px-5"
              nativeButton={false}
              render={<Link href="/dashboard/vendor/services/new" />}
            >
              Add a new service
            </Button>
          </div>
        </>
      ) : null}

      {state === "pending" ? (
        <>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock3 className="size-6" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            Payment still processing
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Stripe has not confirmed the subscription yet. Your plan will update
            automatically once the payment webhook is received. You can refresh
            this page or check your subscription shortly.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button
              className="h-10 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
              nativeButton={false}
              render={<Link href="/dashboard/vendor/subscription" />}
            >
              View subscription
            </Button>
            <Button
              variant="outline"
              className="h-10 rounded-full px-5"
              onClick={() => window.location.reload()}
            >
              Refresh status
            </Button>
          </div>
        </>
      ) : null}

      {state === "error" ? (
        <>
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-6" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold">
            We couldn&apos;t confirm your payment
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {message ??
              "Please check your subscription page or contact support if you were charged."}
          </p>
          <Button
            className="mt-6 h-10 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            Back to subscription
          </Button>
        </>
      ) : null}
    </section>
  )
}
