import Link from "next/link"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { SiteLogo } from "@/components/site-logo"

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/services" },
  { label: "Join as a Vendor", href: "/sign-up?role=vendor" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Create Account", href: "/sign-up" },
] as const

const categoryLinks = [
  { label: "Photography & Videography", href: "/services/photography" },
  { label: "Wedding Venues", href: "/services/venues" },
  { label: "Decoration & Florists", href: "/services/florists" },
  { label: "Catering Services", href: "/services/catering" },
  { label: "Makeup & Styling", href: "/services/makeup" },
] as const

const contactItems = [
  {
    icon: Mail,
    label: "hello@weddingplan.com",
    href: "mailto:hello@weddingplan.com",
  },
  {
    icon: Phone,
    label: "+1 (555) 014-2026",
    href: "tel:+15550142026",
  },
  {
    icon: MapPin,
    label: "128 Rosewood Avenue, Suite 4, New York, NY 10012",
  },
  {
    icon: Clock,
    label: "Mon–Fri, 9:00 am – 6:00 pm ET",
  },
] as const

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M18.9 2H22l-7.1 8.1L23 22h-6.4l-5-6.5L5.8 22H2.6l7.6-8.7L2 2h6.6l4.5 5.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
    </svg>
  )
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  )
}

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: InstagramIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    icon: FacebookIcon,
  },
  {
    label: "X",
    href: "https://x.com/",
    icon: XIcon,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/",
    icon: YouTubeIcon,
  },
] as const

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-muted/30">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.4fr_1.5fr] lg:gap-12">
          <div className="max-w-sm">
            <SiteLogo />
            <p className="mt-4 text-sm leading-6 text-pretty text-muted-foreground">
              WeddingPlan connects couples with trusted venues, photographers,
              florists, and planners — so every detail of your celebration comes
              together beautifully.
            </p>

            <ul className="mt-5 flex flex-wrap items-center gap-2">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`WeddingPlan on ${social.label}`}
                    className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors outline-none hover:border-brand/40 hover:bg-brand-soft hover:text-brand-soft-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <social.icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-labelledby="footer-navigation">
            <h2
              id="footer-navigation"
              className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase"
            >
              Navigation
            </h2>
            <ul className="mt-4 grid gap-2.5">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-md text-sm text-muted-foreground transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-categories">
            <h2
              id="footer-categories"
              className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase"
            >
              Categories
            </h2>
            <ul className="mt-4 grid gap-2.5">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-md text-sm text-muted-foreground transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Contact &amp; Connect
            </h2>
            <ul className="mt-4 grid gap-3">
              {contactItems.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 text-sm leading-5 text-muted-foreground"
                >
                  <item.icon className="mt-0.5 size-4 shrink-0 text-brand" />
                  {"href" in item && item.href ? (
                    <a
                      href={item.href}
                      className="rounded-md transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} WeddingPlan. All rights reserved.</p>
          <p>Thoughtfully planned for couples and wedding professionals.</p>
        </div>
      </div>
    </footer>
  )
}
