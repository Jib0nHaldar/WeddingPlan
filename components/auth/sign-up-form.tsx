"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react"

import { AuthCard } from "@/components/auth/auth-card"
import { GoogleButton } from "@/components/auth/google-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { apiFetch } from "@/lib/api/client"
import { fileToProfileImage, uploadProfileImage } from "@/lib/profile-image"
import type { SignUpRole } from "@/types/app"
import { toast } from "sonner"

export type AccountRole = SignUpRole

const roles = [
  {
    value: "customer",
    label: "Customer",
    description: "Plan & book services",
  },
  {
    value: "vendor",
    label: "Vendor",
    description: "Publish wedding services",
  },
] as const satisfies ReadonlyArray<{
  value: AccountRole
  label: string
  description: string
}>

type SignUpFormProps = {
  defaultRole?: AccountRole
}

export function SignUpForm({ defaultRole = "customer" }: SignUpFormProps) {
  const router = useRouter()
  const [role, setRole] = React.useState<AccountRole>(defaultRole)
  const [showPassword, setShowPassword] = React.useState(false)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [accountCreated, setAccountCreated] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const submittingRef = React.useRef(false)

  React.useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
      }
    }
  }, [photoPreview])

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      setPhotoPreview(null)
      return
    }

    setPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submittingRef.current || accountCreated) {
      return
    }

    submittingRef.current = true
    setErrorMessage(null)

    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get("fullName") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const selectedRole: AccountRole =
      formData.get("role") === "vendor" ? "vendor" : "customer"
    const profilePhoto = formData.get("profilePhoto")

    setIsSubmitting(true)

    try {
      let profileImage: string | undefined

      if (profilePhoto instanceof File && profilePhoto.size > 0) {
        if (profilePhoto.size > 5 * 1024 * 1024) {
          const message = "Profile photo must be 5MB or smaller."
          setErrorMessage(message)
          toast.error("Photo not accepted", { description: message })
          return
        }

        try {
          profileImage = await fileToProfileImage(profilePhoto)
        } catch {
          const message =
            "Could not process your profile photo. Please choose another image."
          setErrorMessage(message)
          toast.error("Could not process photo", { description: message })
          return
        }
      }

      const { error } = await authClient.signUp.email({
        name: fullName,
        email,
        password,
        accountType: selectedRole,
      })

      if (error) {
        const message =
          error.message ?? "Could not create your account. Please try again."
        setErrorMessage(message)
        toast.error("Could not create account", { description: message })
        return
      }

      setAccountCreated(true)
      toast.success("Account created", {
        description: "Your WedPlan account is ready.",
      })

      if (profileImage) {
        try {
          const image = await uploadProfileImage(profileImage)
          await apiFetch("/users/me", {
            method: "PATCH",
            body: JSON.stringify({ image }),
          })
          window.dispatchEvent(new Event("wedplan:session-updated"))
        } catch {
          const message =
            "Your account was created, but the profile photo could not be uploaded. You can add it from Profile Settings."
          setErrorMessage(message)
          toast.error("Photo upload failed", { description: message })
          return
        }
      }

      window.dispatchEvent(new Event("wedplan:session-updated"))
      router.push(`/dashboard/${selectedRole}`)
      router.refresh()
    } catch {
      const message = "Something went wrong. Please try again."
      setErrorMessage(message)
      toast.error("Could not create account", { description: message })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Create your WedPlan account"
      description="Join as a couple planning your wedding or a vendor offering curated services."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
          >
            {errorMessage}
          </p>
        ) : null}

        <fieldset>
          <legend className="mb-2.5 text-sm font-medium text-foreground">
            Account Role
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map((item) => (
              <label key={item.value} className="relative block cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={item.value}
                  checked={role === item.value}
                  onChange={() => setRole(item.value)}
                  className="peer sr-only"
                />
                <span className="flex h-full flex-col gap-1 rounded-xl border border-input bg-background p-3.5 pr-8 transition-colors peer-checked:border-brand peer-checked:bg-brand-soft/60 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
                  <span className="text-sm font-semibold text-foreground">
                    {item.label}
                  </span>
                  <span className="text-xs leading-4 text-muted-foreground">
                    {item.description}
                  </span>
                </span>
                <span className="pointer-events-none absolute top-3.5 right-3.5 flex size-4 items-center justify-center rounded-full border border-input bg-background text-transparent peer-checked:border-brand peer-checked:bg-brand peer-checked:text-brand-foreground">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center gap-4 rounded-xl border border-input bg-muted/30 p-3.5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50">
          <Avatar className="size-12 border border-border/70">
            {photoPreview ? (
              <AvatarImage src={photoPreview} alt="Selected profile photo" />
            ) : null}
            <AvatarFallback className="bg-brand-soft text-sm font-semibold text-brand-soft-foreground">
              WP
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <Label
              htmlFor="profilePhoto"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1.5 text-[0.7rem] font-medium transition-colors hover:bg-muted"
            >
              <Camera className="size-3.5" />
              Upload Profile Photo (Optional)
            </Label>
            <Input
              id="profilePhoto"
              name="profilePhoto"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
            />
            <p className="mt-1.5 text-xs leading-4 text-muted-foreground">
              PNG, JPG or WebP, max 5MB. Shown on your profile and in the
              navbar.
            </p>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="fullName">Full Name</Label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Emma Watson"
              required
              className="h-11 rounded-xl bg-background pl-10"
            />
          </div>
        </div>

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
              autoComplete="new-password"
              placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
              required
              minLength={6}
              pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}"
              aria-describedby="password-hint"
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
          <p
            id="password-hint"
            className="text-xs leading-4 text-muted-foreground"
          >
            Must be at least 6 characters with 1 uppercase and 1 lowercase
            letter.
          </p>
        </div>

        {accountCreated ? (
          <Button
            type="button"
            onClick={() => router.push(`/dashboard/${role}/settings`)}
            className="mt-1 h-11 w-full rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
          >
            Go to Profile Settings
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-11 w-full rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        )}

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[0.7rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Or continue with
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton
          label="Sign up with Google"
          role={role}
          callbackURL={`/dashboard/${role}`}
        />
      </form>
    </AuthCard>
  )
}
