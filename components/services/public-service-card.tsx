import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin, Sparkles } from "lucide-react"

import type { PublicServiceSummary } from "@/types/services"
import { formatCurrency } from "@/lib/format"

function getVendorInitials(name: string) {
  return (
    name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "WP"
  )
}

function VendorLine({
  service,
  compact,
}: {
  service: PublicServiceSummary
  compact: boolean
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={
          compact
            ? "flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[0.58rem] font-semibold text-brand-soft-foreground"
            : "flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[0.65rem] font-semibold text-brand-soft-foreground"
        }
      >
        {getVendorInitials(service.vendorName)}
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
  )
}

function ServiceImage({
  service,
  featured,
}: {
  service: PublicServiceSummary
  featured: boolean
}) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
      <Image
        src={service.images[0] || "/wedding-venue.jpg"}
        alt={service.images[0] ? service.name : "Wedding service"}
        fill
        sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      {featured ? (
        <>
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
            {formatCurrency(service.price)}
          </span>
        </>
      ) : (
        <span className="absolute top-3 left-3 rounded-full border border-white/30 bg-black/45 px-3 py-1 text-[0.68rem] font-medium text-white backdrop-blur">
          {service.categoryLabel}
        </span>
      )}
    </div>
  )
}

export function PublicServiceCard({
  service,
  variant = "directory",
}: {
  service: PublicServiceSummary
  variant?: "directory" | "featured"
}) {
  const featured = variant === "featured"
  const detailsHref = `/services/${service.id}`

  return (
    <article
      className={`group overflow-hidden border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/5 ${featured ? "rounded-xl" : "rounded-2xl"}`}
    >
      <Link
        href={detailsHref}
        aria-label={`View details for ${service.name}`}
        className="relative block overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ServiceImage service={service} featured={featured} />
      </Link>

      {featured ? (
        <div className="p-3 sm:p-3.5">
          <Link
            href={detailsHref}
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
          <div className="mt-2 border-t border-border/70 pt-2">
            <VendorLine service={service} compact />
          </div>
          <Link
            href={detailsHref}
            className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-brand text-[0.68rem] font-semibold text-brand-foreground transition outline-none hover:bg-brand/90 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            View Details <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : (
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
              {formatCurrency(service.price)}
              <span className="block text-[0.65rem] font-normal text-muted-foreground">
                starting at
              </span>
            </p>
          </div>
          <div className="mt-4 flex min-w-0 items-center justify-between gap-3 border-t border-border/70 pt-3">
            <VendorLine service={service} compact={false} />
            <Link
              href={detailsHref}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-soft-foreground transition outline-none hover:bg-brand hover:text-brand-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              View details <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </article>
  )
}
