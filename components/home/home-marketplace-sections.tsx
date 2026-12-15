import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react"

import { serviceCategories } from "@/lib/service-categories"
import type { PublicServiceSummary } from "@/lib/services"
import type { ServiceCategory } from "@/lib/service-categories"

const categoryDetails = {
  photography: {
    description: "Capture the moments and memories of your celebration.",
  },
  venues: {
    description: "Find a setting that feels just right for your day.",
  },
  florists: {
    description: "Discover florals, styling, and celebration decor.",
  },
  catering: {
    description: "Explore menus and catering for your wedding guests.",
  },
  makeup: {
    description: "Find beauty and styling professionals for the occasion.",
  },
  fashion: {
    description: "Explore wedding attire and fashion services.",
  },
} as const

const categoryFallbackImages: Record<ServiceCategory, string> = {
  photography: "/wedding-banner.jpg",
  venues: "/wedding-venue.jpg",
  florists: "/wedding-banner.jpg",
  catering: "/wedding-venue.jpg",
  makeup: "/wedding-banner.jpg",
  fashion: "/wedding-venue.jpg",
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price)
}

function serviceInitials(name: string) {
  return (
    name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "WP"
  )
}

export function FeaturedWeddingServices({
  services,
}: {
  services: PublicServiceSummary[]
}) {
  return (
    <section className="border-b border-border/70 bg-[#fdfbf9] py-10 sm:py-12 lg:py-14 dark:bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-brand uppercase">
              Curated showcase
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Featured Wedding Services
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-sm">
              Explore approved, active wedding services from professionals
              listed on WedPlan.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand-soft-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Browse all services <ArrowRight className="size-4" />
          </Link>
        </div>

        {services.length > 0 ? (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article
                  key={service.id}
                  className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                    <Image
                      src={service.images[0] || "/wedding-venue.jpg"}
                      alt={service.images[0] ? service.name : "Wedding service"}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
                    <div className="absolute top-2 left-2 flex max-w-[calc(100%-1rem)] flex-wrap gap-1.5">
                      <span className="rounded-full border border-white/30 bg-black/55 px-2 py-1 text-[0.58rem] font-medium text-white backdrop-blur">
                        {service.categoryLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#f2cf75]/70 bg-[#f7e3a8]/95 px-2 py-1 text-[0.58rem] font-semibold text-[#5b3b0b]">
                        <Sparkles className="size-3" /> Featured Partner
                      </span>
                    </div>
                    <span className="absolute right-2 bottom-2 rounded-md bg-black/70 px-2 py-1 text-[0.66rem] font-semibold text-white backdrop-blur">
                      {formatPrice(service.price)}
                    </span>
                  </div>

                  <div className="p-3 sm:p-3.5">
                    <Link
                      href={`/services/${service.id}`}
                      aria-label={`View details for ${service.name}`}
                      className="block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <h3 className="truncate font-serif text-sm leading-snug font-semibold sm:text-base">
                        {service.name}
                      </h3>
                    </Link>
                    <p className="mt-1 flex items-center gap-1 text-[0.66rem] text-muted-foreground">
                      <MapPin className="size-3 shrink-0 text-brand" />
                      <span className="truncate">
                        {service.location || "Location available on request"}
                      </span>
                    </p>
                    <p className="mt-1 line-clamp-2 min-h-8 text-[0.65rem] leading-4 text-muted-foreground">
                      {service.description ||
                        `${service.categoryLabel} for your wedding day.`}
                    </p>

                    <div className="mt-2 flex min-w-0 items-center gap-2 border-t border-border/70 pt-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[0.58rem] font-semibold text-brand-soft-foreground">
                          {serviceInitials(service.vendorName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[0.66rem] font-medium">
                            {service.vendorName}
                          </span>
                          {service.vendorPlan === "premium" ? (
                            <span className="mt-0.5 block text-[0.58rem] leading-3 text-muted-foreground">
                              Premium Vendor
                            </span>
                          ) : null}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/services/${service.id}`}
                      className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-[0.68rem] font-semibold text-brand-foreground transition outline-none hover:bg-brand/90 focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      View Details <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            {services.length < 6 ? (
              <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
                Showing all {services.length} currently approved and active
                {services.length === 1 ? " service" : " services"}. More
                listings will appear here as they are approved.
              </p>
            ) : null}
          </>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
              <Search className="size-5" />
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold">
              New featured services are on their way
            </h3>
            <p className="mx-auto mt-1.5 max-w-lg text-sm leading-6 text-muted-foreground">
              Approved and active vendor listings will appear here. You can
              browse the directory while new services are being reviewed.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export function WeddingServiceCategoriesSection({
  services,
}: {
  services: PublicServiceSummary[]
}) {
  return (
    <section className="bg-brand-soft/25 py-14 sm:py-18 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-brand uppercase">
            Explore by specialty
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            Wedding Service Categories
          </h2>
          <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-muted-foreground sm:text-sm">
            Select a category to browse specialists tailored to every chapter of
            your wedding weekend.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCategories.map((category) => {
            const details = categoryDetails[category.value]
            const image =
              services.find(
                (service) =>
                  service.category === category.value && service.images[0]
              )?.images[0] ?? categoryFallbackImages[category.value]

            return (
              <Link
                key={category.value}
                href={category.href}
                className="group relative block aspect-[16/9] overflow-hidden rounded-xl border border-border/80 bg-muted shadow-sm transition outline-none hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/5" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <span className="min-w-0">
                    <span className="mb-1 inline-flex rounded-full border border-white/35 bg-black/35 px-2 py-0.5 text-[0.56rem] font-medium text-white/90 backdrop-blur">
                      WedPlan collection
                    </span>
                    <span className="block truncate font-serif text-lg font-semibold text-white sm:text-xl">
                      {category.label}
                    </span>
                    <span className="mt-0.5 line-clamp-1 block text-[0.65rem] leading-4 text-white/80">
                      {details.description}
                    </span>
                  </span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-white group-hover:text-brand">
                    <ArrowRight className="size-4" />
                  </span>
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
