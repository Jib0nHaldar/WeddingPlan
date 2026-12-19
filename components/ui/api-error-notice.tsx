"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CloudOff, Loader2, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ApiErrorNotice({
  title = "We couldn't load this content right now",
  description = "The service is temporarily unavailable. Please try again in a moment.",
  className,
}: {
  title?: string
  description?: string
  className?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()

  function handleRetry() {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-amber-300/60 bg-amber-50 px-5 py-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <CloudOff className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-medium">{title}</p>
          <p className="mt-1 text-xs leading-5 opacity-80">{description}</p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={handleRetry}
        className="h-9 shrink-0 self-start rounded-full border-amber-900/20 bg-transparent px-4 text-amber-950 hover:bg-amber-900/10 sm:self-auto dark:border-amber-200/20 dark:text-amber-100 dark:hover:bg-amber-200/10"
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <RotateCcw className="size-4" />
        )}
        {isPending ? "Retrying…" : "Try again"}
      </Button>
    </div>
  )
}
