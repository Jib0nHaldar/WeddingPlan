"use client"

import * as React from "react"
import { Loader2, Link2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function GoogleAccountLink({ callbackURL }: { callbackURL: string }) {
  const [isLinking, setIsLinking] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  async function handleLinkGoogle() {
    setIsLinking(true)
    setErrorMessage(null)

    try {
      const { error } = await authClient.linkSocial({
        provider: "google",
        callbackURL,
        errorCallbackURL: callbackURL,
      })

      if (error) {
        const message =
          error.message ?? "Could not link Google. Please try again."
        setErrorMessage(message)
        toast.error("Could not link Google", { description: message })
        return
      }

      toast.success("Google account linked", {
        description: "You can now sign in with Google.",
      })
    } catch {
      const message = "Could not link Google. Please try again."
      setErrorMessage(message)
      toast.error("Could not link Google", { description: message })
    } finally {
      setIsLinking(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">Google</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Sign in with your existing method, then link Google to use either
          sign-in option.
        </p>
        {errorMessage ? (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {errorMessage}
          </p>
        ) : null}
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={isLinking}
        onClick={handleLinkGoogle}
        className="h-9 shrink-0 rounded-full px-4"
      >
        {isLinking ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Link2 className="size-4" />
        )}
        {isLinking ? "Connecting…" : "Link Google account"}
      </Button>
    </div>
  )
}
