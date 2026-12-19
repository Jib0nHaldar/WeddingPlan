"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { toast } from "sonner"

import { AuthCard } from "@/components/auth/auth-card"
import { GoogleButton } from "@/components/auth/google-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

export function SignInForm({
  callbackURL = "/",
  googleAccountConflict = false,
}: {
  callbackURL?: string
  googleAccountConflict?: boolean
}) {
  const router = useRouter()
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const submittingRef = React.useRef(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submittingRef.current) {
      return
    }

    submittingRef.current = true
    setErrorMessage(null)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    setIsSubmitting(true)

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      })

      if (error) {
        const message = error.message ?? "Invalid email or password."
        setErrorMessage(message)
        toast.error("Sign in failed", { description: message })
        return
      }

      const role = data?.user?.role ?? "customer"
      const destination =
        callbackURL && callbackURL !== "/"
          ? callbackURL
          : role === "admin"
            ? "/dashboard/admin"
            : role === "vendor"
              ? "/dashboard/vendor"
              : "/dashboard/customer"
      toast.success("Signed in successfully", {
        description: "Welcome back to WedPlan.",
      })
      window.dispatchEvent(new Event("wedplan:session-updated"))
      router.push(destination)
      router.refresh()
    } catch {
      const message = "Something went wrong. Please try again."
      setErrorMessage(message)
      toast.error("Sign in failed", { description: message })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your wedding plans, saved vendors, and bookings."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          New to WedPlan?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
        {googleAccountConflict ? (
          <p
            role="status"
            className="rounded-xl border border-brand/20 bg-brand-soft/40 px-3.5 py-2.5 text-sm leading-5 text-foreground"
          >
            This Google email already has a WedPlan account. Sign in with your
            existing method first, then link Google in Profile Settings.
          </p>
        ) : null}
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              className="h-11 rounded-xl bg-background pl-10"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              className="h-11 rounded-xl bg-background pr-11 pl-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-11 w-full rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[0.7rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Or continue with
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton
          label="Sign in with Google"
          callbackURL={callbackURL !== "/" ? callbackURL : "/dashboard"}
          errorCallbackURL={`/sign-in?error=google-account-not-linked&callbackURL=${encodeURIComponent(callbackURL)}`}
        />
      </form>
    </AuthCard>
  )
}
