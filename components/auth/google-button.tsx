"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.9Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.29v3.12A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.28a7.2 7.2 0 0 1 0-4.56V6.6H1.29a12 12 0 0 0 0 10.8l4.01-3.12Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.29 6.6l4.01 3.12C6.24 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  )
}

export function GoogleButton({
  label,
  callbackURL = "/",
  errorCallbackURL = "/sign-in?error=google-account-not-linked",
  role,
}: {
  label: string
  callbackURL?: string
  errorCallbackURL?: string
  role?: "customer" | "vendor"
}) {
  const [isLoading, setIsLoading] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  async function handleGoogleSignIn() {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL,
        ...(role ? { additionalData: { accountType: role } } : {}),
      })

      if (error) {
        const message =
          error.message ?? "Google sign-in failed. Please try again."
        setErrorMessage(message)
        toast.error("Google sign-in failed", { description: message })
      }
    } catch {
      const message = "Google sign-in failed. Please try again."
      setErrorMessage(message)
      toast.error("Google sign-in failed", { description: message })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
        className="h-11 w-full rounded-full bg-background text-sm font-medium"
      >
        {isLoading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GoogleIcon className="size-4" />
        )}
        {isLoading ? "Connecting to Google..." : label}
      </Button>
      {errorMessage ? (
        <p role="alert" className="text-center text-xs text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
