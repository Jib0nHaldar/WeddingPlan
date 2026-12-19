"use client"

import * as React from "react"
import { MapPin, Search } from "lucide-react"

import {
  PublicServiceCard,
} from "@/components/services/public-service-card"
import { ApiErrorNotice } from "@/components/ui/api-error-notice"
import { FilterSelect, SearchField } from "@/components/ui/filter-fields"
import { serviceCategories } from "@/lib/service-categories"
import type { PublicServiceSummary } from "@/types/services"

type SortOption = "featured" | "price_asc" | "price_desc"

export function ServiceBrowser({
  services,
  initialCategory,
  unavailable = false,
}: {
  services: PublicServiceSummary[]
  initialCategory?: string
  unavailable?: boolean
}) {
  const [nameQuery, setNameQuery] = React.useState("")
  const [locationQuery, setLocationQuery] = React.useState("")
  const [category, setCategory] = React.useState(
    serviceCategories.some((item) => item.value === initialCategory)
      ? initialCategory!
      : ""
  )
  const [sort, setSort] = React.useState<SortOption>("featured")

  const filteredServices = React.useMemo(() => {
    const name = nameQuery.trim().toLocaleLowerCase()
    const location = locationQuery.trim().toLocaleLowerCase()

    const matched = services.filter((service) => {
      const matchesName =
        !name || service.name.toLocaleLowerCase().includes(name)
      const matchesCategory = !category || service.category === category
      const matchesLocation =
        !location || service.location.toLocaleLowerCase().includes(location)

      return matchesName && matchesCategory && matchesLocation
    })

    if (sort === "price_asc") {
      return [...matched].sort((a, b) => a.price - b.price)
    }
    if (sort === "price_desc") {
      return [...matched].sort((a, b) => b.price - a.price)
    }
    return matched
  }, [category, locationQuery, nameQuery, services, sort])

  function clearFilters() {
    setNameQuery("")
    setLocationQuery("")
    setCategory("")
    setSort("featured")
  }

  if (unavailable) {
    return (
      <ApiErrorNotice
        title="We couldn't load wedding services"
        description="The service directory is temporarily unavailable. Please try again in a moment."
      />
    )
  }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1.25fr_0.85fr_0.85fr]">
          <SearchField
            label="Search by service name"
            value={nameQuery}
            onValueChange={setNameQuery}
            placeholder="e.g. wedding photography"
            inputClassName="h-10 rounded-xl pl-9"
          />

          <FilterSelect
            label="Category"
            value={category}
            onValueChange={setCategory}
            selectClassName="h-10"
            options={[
              { value: "", label: "All categories" },
              ...serviceCategories,
            ]}
          />

          <SearchField
            label="Location"
            value={locationQuery}
            onValueChange={setLocationQuery}
            placeholder="City, state, or region"
            icon={MapPin}
            inputClassName="h-10 rounded-xl pl-9"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-border/70 pt-3">
          <p aria-live="polite" className="pb-1 text-xs text-muted-foreground">
            {filteredServices.length}{" "}
            {filteredServices.length === 1 ? "service" : "services"} found
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1">
              <span className="text-xs font-medium">Sort by price</span>
              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as SortOption)
                }
                className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </label>
            {nameQuery || locationQuery || category || sort !== "featured" ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mb-1 rounded-md px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {filteredServices.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <PublicServiceCard key={service.id} service={service} />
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
