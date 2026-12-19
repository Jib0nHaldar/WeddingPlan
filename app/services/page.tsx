import type { Metadata } from "next"

import { ServiceBrowser } from "@/components/services/service-browser"
import { getServicesResult } from "@/lib/api/services"
import { isServiceCategory } from "@/lib/service-categories"

export const metadata: Metadata = {
  title: "Browse Wedding Services | WedPlan",
  description:
    "Explore approved wedding venues, photographers, florists, caterers, stylists, and fashion services on WedPlan.",
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const [{ services, unavailable }, params] = await Promise.all([
    getServicesResult(),
    searchParams,
  ])
  const requestedCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category

  return (
    <main className="flex-1 bg-background">
      <section className="border-b border-border/70 bg-brand-soft/25">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-brand uppercase">
            The WedPlan directory
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Find the right people for your day.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Explore approved wedding professionals, compare starting prices, and
            find services in the places that matter to you. Browsing is open to
            everyone.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <ServiceBrowser
          key={requestedCategory ?? "all"}
          services={services}
          unavailable={unavailable}
          initialCategory={
            isServiceCategory(requestedCategory) ? requestedCategory : undefined
          }
        />
      </section>
    </main>
  )
}
