"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Crown,
  LayoutDashboard,
  MapPin,
  Search,
  Send,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"

const benefits = [
  {
    title: "Curated, admin-reviewed services",
    description:
      "Listings are reviewed before they appear, helping couples discover professionals with clear service details.",
  },
  {
    title: "Prices and locations up front",
    description:
      "Compare starting prices and service areas, then narrow the options to fit your celebration.",
  },
  {
    title: "A dedicated dashboard for every role",
    description:
      "Couples and vendors get a focused space to follow booking requests and keep important details organized.",
  },
  {
    title: "Simple plans for wedding businesses",
    description:
      "Start with up to three active services or choose Premium for unlimited listings and a premium badge.",
  },
] as const

const steps = [
  {
    number: "01",
    title: "Discover services",
    description:
      "Browse approved photography, venues, florists, catering, makeup, and fashion services by category and location.",
    icon: Search,
  },
  {
    number: "02",
    title: "Send a booking request",
    description:
      "Share your event date, location, and a note with the professional you would like to work with.",
    icon: Send,
  },
  {
    number: "03",
    title: "Keep plans together",
    description:
      "Follow responses from your customer dashboard and keep your vendor conversations easy to find.",
    icon: CalendarDays,
  },
] as const

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function HomeHighlights() {
  return (
    <>
      <section className="border-y border-[#eadfd8] bg-[#fbf8f6] py-16 sm:py-20 lg:py-24 dark:border-border dark:bg-background">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-8">
          <div>
            <Reveal>
              <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-brand uppercase">
                The WedPlan promise
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Why Choose WedPlan?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Designed for couples and wedding professionals alike, WedPlan
                brings service discovery, clear listing details, and booking
                requests into one thoughtful experience.
              </p>
            </Reveal>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {benefits.map((benefit, index) => (
                <Reveal key={benefit.title} delay={index * 0.06}>
                  <article className="h-full rounded-2xl border border-[#eadfd8] bg-white p-4 shadow-sm shadow-[#3a1520]/[0.03] sm:p-5 dark:border-border dark:bg-card">
                    <CheckCircle2 className="size-4 text-brand" />
                    <h3 className="mt-3 text-sm font-semibold text-foreground">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground sm:text-[0.8rem]">
                      {benefit.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.1}>
            <aside className="overflow-hidden rounded-[1.75rem] border border-[#eadfd8] bg-gradient-to-br from-white via-[#fffdfb] to-[#f4eee6] p-6 shadow-sm sm:p-8 dark:border-border dark:from-card dark:via-card dark:to-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[0.68rem] font-semibold text-brand-soft-foreground">
                <Crown className="size-3.5" />
                For wedding businesses
              </span>
              <h3 className="mt-4 max-w-md font-serif text-2xl leading-tight font-semibold text-balance sm:text-3xl">
                Grow your studio with a plan that fits.
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Create a professional listing, receive booking requests, and
                manage your services from one vendor dashboard.
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl border border-[#eadfd8] bg-white/70 p-4 sm:grid-cols-2 dark:border-border dark:bg-background/50">
                <div>
                  <p className="text-xs font-semibold">Free Plan</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Up to 3 active services
                  </p>
                </div>
                <div className="sm:border-l sm:border-[#eadfd8] sm:pl-4 dark:sm:border-border">
                  <p className="flex items-center gap-1.5 text-xs font-semibold">
                    <BadgeCheck className="size-4 text-brand" /> Premium ·
                    $29/month
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Unlimited services and a premium badge
                  </p>
                </div>
              </div>

              <Button
                className="mt-6 h-10 w-full rounded-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto"
                nativeButton={false}
                render={<Link href="/services" />}
              >
                Explore wedding services
                <ArrowRight className="size-4" />
              </Button>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-brand uppercase">
              A clearer way to plan
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Your next steps, all in one place.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              From finding the right professional to following a response,
              WedPlan keeps the process straightforward.
            </p>
          </Reveal>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08}>
                <article className="h-full rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-3xl text-brand/40">
                      {step.number}
                    </span>
                    <span className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
                      <step.icon className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                  {index === 0 ? (
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-brand" />
                      Filter by category and location
                    </p>
                  ) : index === 1 ? (
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Send className="size-3.5 text-brand" />A request goes
                      directly to the vendor
                    </p>
                  ) : (
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <LayoutDashboard className="size-3.5 text-brand" />
                      View your request status in your dashboard
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
