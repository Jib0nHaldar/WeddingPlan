import Link from "next/link"
import { HeartCrack } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 text-center shadow-sm sm:p-9">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
          <HeartCrack className="size-6" />
        </span>
        <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-brand uppercase">
          404
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The page or listing you requested doesn&apos;t exist, or it may no
          longer be available.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button
            className="rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
            nativeButton={false}
            render={<Link href="/" />}
          >
            Back to home
          </Button>
          <Button
            variant="outline"
            className="rounded-full px-5"
            nativeButton={false}
            render={<Link href="/services" />}
          >
            Browse services
          </Button>
        </div>
      </section>
    </main>
  )
}
