import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function AccountBlockedPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 text-center shadow-sm sm:p-9">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-semibold">
          Account access is blocked
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This account cannot access protected WeddingPlan features. Contact
          support if you believe this is a mistake.
        </p>
        <Button
          className="mt-6 rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Return home
        </Button>
      </section>
    </main>
  )
}
