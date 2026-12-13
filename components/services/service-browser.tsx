"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react"

import { Input } from "@/components/ui/input"
import { serviceCategories } from "@/lib/service-categories"
import type { PublicServiceSummary } from "@/lib/services"

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price)
}

export function ServiceBrowser({
  services,
  initialCategory,
}: {
  services: PublicServiceSummary[]
  initialCategory?: string
}) {
  const [nameQuery, setNameQuery] = React.useState("")
  const [locationQuery, setLocationQuery] = React.useState("")
  const [category, setCategory] = React.useState(
    serviceCategories.some((item) => item.value === initialCategory)
      ? initialCategory!
      : ""
  )

  const filteredServices = React.useMemo(() => {
    const name = nameQuery.trim().toLocaleLowerCase()
    const location = locationQuery.trim().toLocaleLowerCase()

    return services.filter((service) => {
      const matchesName =
        !name || service.name.toLocaleLowerCase().includes(name)
      const matchesCategory = !category || service.category === category
      const matchesLocation =
        !location || service.location.toLocaleLowerCase().includes(location)

      return matchesName && matchesCategory && matchesLocation
    })
  }, [category, locationQuery, nameQuery, services])

  function clearFilters() {
    setNameQuery("")
    setLocationQuery("")
    setCategory("")
  }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1.25fr_0.85fr_0.85fr]">
          <label className="grid gap-1.5">
            <span className="text-xs font-medium">Search by service name</span>
            <span className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={nameQuery}
                onChange={(event) => setNameQuery(event.target.value)}
                placeholder="e.g. wedding photography"
                className="h-10 rounded-xl pl-9"
                type="search"
              />
            </span>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-medium">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm transition outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">All categories</option>
              {serviceCategories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-medium">Location</span>
            <span className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={locationQuery}
                onChange={(event) => setLocationQuery(event.target.value)}
                placeholder="City, state, or region"
                className="h-10 rounded-xl pl-9"
              />
            </span>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {filteredServices.length}{" "}
            {filteredServices.length === 1 ? "service" : "services"} found
          </p>
          {nameQuery || locationQuery || category ? (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {filteredServices.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/5"
            >
              <Link
                href={`/services/${service.id}`}
                aria-label={`View details for ${service.name}`}
                className="relative block aspect-[16/10] overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Image
                  src={service.images[0] || "/wedding-venue.jpg"}
                  alt={service.images[0] ? service.name : "Wedding service"}
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3 rounded-full border border-white/30 bg-black/45 px-3 py-1 text-[0.68rem] font-medium text-white backdrop-blur">
                  {service.categoryLabel}
                </span>
              </Link>

              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 font-serif text-lg leading-snug font-semibold">
                      {service.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">
                        {service.location || "Location available on request"}
                      </span>
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-sm font-semibold text-brand">
                    {formatPrice(service.price)}
                    <span className="block text-[0.65rem] font-normal text-muted-foreground">
                      starting at
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex min-w-0 items-center justify-between gap-3 border-t border-border/70 pt-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[0.65rem] font-semibold text-brand-soft-foreground">
                      {service.vendorName
                        .split(/[\s._-]+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase())
                        .join("")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium">
                        {service.vendorName}
                      </span>
                      {service.vendorPlan === "premium" ? (
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[0.62rem] font-medium text-brand">
                          <Sparkles className="size-3" /> Premium vendor
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <Link
                    href={`/services/${service.id}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-soft-foreground outline-none transition hover:bg-brand hover:text-brand-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    View details <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
            <Search className="size-5" />
          </span>
          <h2 className="mt-4 font-serif text-xl font-semibold">
            {services.length
              ? "No services match these filters"
              : "New services are on their way"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {services.length
              ? "Try a different name, category, or location, or clear your filters to see all available services."
              : "Approved and active wedding services will appear here as vendors publish their listings."}
          </p>
          {services.length && (nameQuery || locationQuery || category) ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-full bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition hover:bg-brand/90"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
