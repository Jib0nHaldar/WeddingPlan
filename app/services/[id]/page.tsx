import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { headers } from "next/headers"
import type { Metadata } from "next"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  MapPin,
  Sparkles,
} from "lucide-react"

import { BookingRequestForm } from "@/components/services/booking-request-form"
import { ApiErrorNotice } from "@/components/ui/api-error-notice"
import { Button } from "@/components/ui/button"
import { getServiceResult } from "@/lib/api/services"
import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/roles"
import { isBlockedUser } from "@/lib/user-status"
import { formatCurrency } from "@/lib/format"

export const metadata: Metadata = {
  title: "Wedding Service Details | WedPlan",
  description: "View a curated wedding service and send a booking request.",
}

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    const callbackURL = `/services/${encodeURIComponent(id)}`
    redirect(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`)
  }

  if (isBlockedUser(session.user)) {
    redirect("/account-blocked")
  }

  const { service, unavailable } = await getServiceResult(id)

  if (unavailable) {
    return (
      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft className="size-4" /> Back to services
          </Link>
          <ApiErrorNotice
            className="mt-5"
            title="We couldn't load this service right now"
            description="The service details are temporarily unavailable. Please try again in a moment."
          />
        </div>
      </main>
    )
  }

  if (!service) {
    notFound()
  }

  const role = normalizeRole(session.user.role)
  const isCustomer = role === "customer"
  const images = service.images.length
    ? service.images
    : ["/wedding-venue.jpg"]
  const image = images[0]
  const initials = service.vendorName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

  return (
    <main className="flex-1 bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" /> Back to services
        </Link>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)] lg:gap-8">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
              <Image
                src={image}
                alt={service.images[0] ? service.name : "Wedding service"}
                fill
                priority
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full border border-white/30 bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                {service.categoryLabel}
              </span>
            </div>

            {images.length > 1 ? (
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {images.map((source, index) => (
                  <div
                    key={`${source}-${index}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
                  >
                    <Image
                      src={source}
                      alt={`${service.name} image ${index + 1}`}
                      fill
                      sizes="(min-width: 640px) 16vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-brand uppercase">
                    Approved wedding service
                  </p>
                  <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                    {service.name}
                  </h1>
                  <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="size-4 shrink-0 text-brand" />
                    {service.location || "Location available on request"}
                  </p>
                </div>
                <p className="text-right text-lg font-semibold text-brand">
                  {formatCurrency(service.price)}
                  <span className="block text-xs font-normal text-muted-foreground">
                    starting price
                  </span>
                </p>
              </div>

              <section className="mt-7 border-t border-border/70 pt-6">
                <h2 className="font-serif text-xl font-semibold">
                  About this service
                </h2>
                <p className="mt-3 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                  {service.description ||
                    "Contact the vendor to learn more about this service."}
                </p>
              </section>

              <section className="mt-7 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="font-serif text-xl font-semibold">
                  Your vendor
                </h2>
                <div className="mt-4 flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-soft-foreground">
                    {initials || "WP"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {service.vendorName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Wedding professional · {service.categoryLabel}
                    </p>
                  </div>
                  {service.vendorPlan === "premium" ? (
                    <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-[0.68rem] font-semibold text-brand-soft-foreground">
                      <Sparkles className="size-3.5" /> Premium
                    </span>
                  ) : null}
                </div>
              </section>
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="size-4 text-brand" />
              Request this service
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Share a few event details to start a conversation with{" "}
              {service.vendorName}.
            </p>

            {isCustomer ? (
              <div className="mt-5">
                <BookingRequestForm serviceId={service.id} />
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <BadgeCheck className="size-4 text-brand" /> Customer account
                  required
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Booking requests are available to customer accounts. You can
                  still browse service details here.
                </p>
                <Button
                  className="mt-4 h-10 w-full rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Go to my dashboard
                </Button>
              </div>
            )}
            <p className="mt-4 text-center text-[0.68rem] leading-5 text-muted-foreground">
              <BadgeCheck className="mr-1 inline size-3.5 align-[-2px] text-brand" />
              Only approved and active listings can receive requests.
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}
