"use client"

import Link from "next/link"
import { RotateCcw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const rawMessage = error.message?.trim()
  console.log(rawMessage, error)
  const isGenericServerError =
    !rawMessage ||
    /server components render|server error|minified react error|application error/i.test(
      rawMessage
    )
  const message = isGenericServerError
    ? "Something went wrong while loading this page. Please try again."
    : rawMessage

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 text-center shadow-sm sm:p-9">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-semibold">
          We hit a small snag
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {message}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button
            className="rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/90"
            onClick={() => reset()}
          >
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Button
            variant="outline"
            className="rounded-full px-5"
            nativeButton={false}
            render={<Link href="/" />}
          >
            Back to home
          </Button>
        </div>
      </section>
    </main>
  )
}
