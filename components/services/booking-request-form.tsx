"use client"

import * as React from "react"
import { LoaderCircle, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { BookingFormState } from "@/types/bookings"
import {
  createCustomerBookingRequest,
} from "@/lib/customer-booking-actions"

const initialState: BookingFormState = { ok: false, message: "" }

export function BookingRequestForm({ serviceId }: { serviceId: string }) {
  const [state, formAction, isPending] = React.useActionState(
    createCustomerBookingRequest,
    initialState
  )

  return (
    <form id="booking-request" action={formAction} className="grid gap-4">
      <input type="hidden" name="serviceId" value={serviceId} />
      {state.message ? (
        <p
          role={state.ok ? "status" : "alert"}
          className={`rounded-xl border px-3.5 py-3 text-sm leading-5 ${
            state.ok
              ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/25 bg-destructive/5 text-destructive"
          }`}
        >
          {state.message}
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
          disabled={state.ok || isPending}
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
          disabled={state.ok || isPending}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="customer-message">Message to the vendor</Label>
        <Textarea
          id="customer-message"
          name="customerMessage"
          maxLength={1000}
          rows={4}
          placeholder="Tell them a little about your plans or what you would like to ask."
          className="rounded-xl"
          disabled={state.ok || isPending}
        />
      </div>

      <Button
        type="submit"
        disabled={isPending || state.ok}
        className="h-11 w-full rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" /> Sending request...
          </>
        ) : state.ok ? (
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
