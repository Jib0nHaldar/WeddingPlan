"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api/client"
import { ApiError } from "@/lib/api/errors"

type Feedback = {
  ok: boolean
  message: string
}

export function BookingRequestForm({ serviceId }: { serviceId: string }) {
  const router = useRouter()
  const [isPending, setIsPending] = React.useState(false)
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isPending || feedback?.ok) {
      return
    }

    const formData = new FormData(event.currentTarget)
    const eventDate = String(formData.get("eventDate") ?? "").trim()
    const eventLocation = String(formData.get("eventLocation") ?? "").trim()
    const message = String(formData.get("message") ?? "").trim()

    if (!eventDate) {
      setFeedback({ ok: false, message: "Choose your event date." })
      return
    }

    if (eventLocation.length < 2) {
      setFeedback({
        ok: false,
        message: "Enter an event location between 2 and 100 characters.",
      })
      return
    }

    setIsPending(true)
    setFeedback(null)

    try {
      await apiFetch("/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId,
          eventDate,
          eventLocation,
          message,
        }),
      })

      setFeedback({
        ok: true,
        message: "Request sent. You can track the vendor's response in My Bookings.",
      })
      router.refresh()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setFeedback({
          ok: false,
          message: "Your session expired. Please sign in again.",
        })
        const callbackURL = `/services/${encodeURIComponent(serviceId)}`
        router.push(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`)
        return
      }

      setFeedback({
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "We couldn't send your booking request. Please try again.",
      })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form
      id="booking-request"
      onSubmit={handleSubmit}
      className="grid gap-4"
    >
      {feedback?.message ? (
        <p
          role={feedback.ok ? "status" : "alert"}
          className={`rounded-xl border px-3.5 py-3 text-sm leading-5 ${
            feedback.ok
              ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/25 bg-destructive/5 text-destructive"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}

      <div className="grid gap-1.5">
        <Label htmlFor="event-date">Event date</Label>
        <Input
          id="event-date"
          name="eventDate"
          type="date"
          required
          className="h-10 rounded-xl"
          disabled={feedback?.ok || isPending}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="event-location">Event location</Label>
        <Input
          id="event-location"
          name="eventLocation"
          required
          minLength={2}
          maxLength={100}
          placeholder="City, venue, or address"
          className="h-10 rounded-xl"
          disabled={feedback?.ok || isPending}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="customer-message">Message to the vendor</Label>
        <Textarea
          id="customer-message"
          name="message"
          maxLength={1000}
          rows={4}
          placeholder="Tell them a little about your plans or what you would like to ask."
          className="rounded-xl"
          disabled={feedback?.ok || isPending}
        />
      </div>

      <Button
        type="submit"
        disabled={isPending || feedback?.ok}
        className="h-11 w-full rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" /> Sending request...
          </>
        ) : feedback?.ok ? (
          "Request sent"
        ) : (
          <>
            <Send className="size-4" /> Send booking request
          </>
        )}
      </Button>
      <p className="text-center text-xs leading-5 text-muted-foreground">
        Your request will appear in your dashboard and be sent to this vendor.
      </p>
    </form>
  )
}
