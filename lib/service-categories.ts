export const serviceCategories = [
  {
    value: "photography",
    label: "Photography & Videography",
    href: "/services?category=photography",
  },
  {
    value: "venues",
    label: "Wedding Venues",
    href: "/services?category=venues",
  },
  {
    value: "florists",
    label: "Decoration & Florist",
    href: "/services?category=florists",
  },
  {
    value: "catering",
    label: "Catering Services",
    href: "/services?category=catering",
  },
  {
    value: "makeup",
    label: "Makeup & Styling",
    href: "/services?category=makeup",
  },
  {
    value: "fashion",
    label: "Wedding Fashion",
    href: "/services?category=fashion",
  },
] as const

export type ServiceCategory = (typeof serviceCategories)[number]["value"]

export function isServiceCategory(value: unknown): value is ServiceCategory {
  return serviceCategories.some((category) => category.value === value)
}

/**
 * Accepts either the short key ("photography") or the canonical label
 * ("Photography & Videography") so listings saved by older versions still map.
 */
export function getServiceCategory(value: unknown) {
  return serviceCategories.find(
    (category) =>
      category.value === value ||
      category.label.toLowerCase() === String(value).trim().toLowerCase()
  )
}

export function normalizeServiceCategory(value: unknown): ServiceCategory | null {
  return getServiceCategory(value)?.value ?? null
}
