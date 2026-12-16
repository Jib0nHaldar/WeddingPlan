"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Camera,
  CheckCircle2,
  Loader2,
  Save,
  TriangleAlert,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { GoogleAccountLink } from "@/components/auth/google-account-link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import { fileToProfileImage, uploadProfileImage } from "@/lib/profile-image"
import type { AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"
import { normalizeVendorPlan, vendorPlanLabel } from "@/lib/vendor-plan"

export type ProfileSettingsUser = {
  name: string
  email: string
  image: string | null
  phone: string | null
  city: string | null
  bio: string | null
  businessName: string | null
  weddingDate: string | null
  vendorPlan?: string | null
}

type ProfileValues = {
  name: string
  phone: string
  city: string
  bio: string
  businessName: string
  weddingDate: string
}

type Feedback = {
  tone: "success" | "error"
  text: string
}

const ACCEPTED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"]
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const BIO_MAX_LENGTH = 500

const roleContent: Record<
  AppRole,
  {
    roleLabel: string
    formDescription: string
    bioLabel: string
    bioPlaceholder: string
  }
> = {
  customer: {
    roleLabel: "Customer",
    formDescription:
      "Update your personal details and avatar. Your role is managed securely by the platform.",
    bioLabel: "About your wedding",
    bioPlaceholder:
      "Share your venue ideas, guest count, or the style you are planning…",
  },
  vendor: {
    roleLabel: "Vendor",
    formDescription:
      "Update your personal details and avatar. Role and subscription status are managed securely by the platform.",
    bioLabel: "Bio / About",
    bioPlaceholder:
      "Tell couples about your studio, your style, and what makes your service special…",
  },
  admin: {
    roleLabel: "Admin",
    formDescription:
      "Update your personal details and avatar. Your role is managed securely by the platform.",
    bioLabel: "Bio / About",
    bioPlaceholder: "Tell the team a little about yourself…",
  },
}

function getInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "WP"

  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function ProfileSettingsForm({
  role,
  user,
}: {
  role: AppRole
  user: ProfileSettingsUser
}) {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const content = roleContent[role]

  const [values, setValues] = React.useState<ProfileValues>({
    name: user.name,
    phone: user.phone ?? "",
    city: user.city ?? "",
    bio: user.bio ?? "",
    businessName: user.businessName ?? "",
    weddingDate: user.weddingDate ?? "",
  })
  const [image, setImage] = React.useState<string | null>(user.image)
  const [isProcessingPhoto, setIsProcessingPhoto] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)

  function setField(field: keyof ProfileValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      setFeedback({
        tone: "error",
        text: "Please choose a PNG, JPG or WebP image.",
      })
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setFeedback({
        tone: "error",
        text: "Profile photo must be 5MB or smaller.",
      })
      return
    }

    setIsProcessingPhoto(true)
    setFeedback(null)

    try {
      setImage(await fileToProfileImage(file))
    } catch {
      setFeedback({
        tone: "error",
        text: "Could not process that photo. Please choose another image.",
      })
    } finally {
      setIsProcessingPhoto(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSaving || isProcessingPhoto) {
      return
    }

    const name = values.name.trim()

    if (!name) {
      setFeedback({ tone: "error", text: "Please enter your full name." })
      return
    }

    setIsSaving(true)
    setFeedback(null)

    try {
      let profileImage = image

      if (profileImage?.startsWith("data:image/")) {
        profileImage = await uploadProfileImage(profileImage)
        setImage(profileImage)
      }

      const { error } = await authClient.updateUser({
        name,
        phone: values.phone.trim(),
        city: values.city.trim(),
        bio: values.bio.trim(),
        ...(role === "vendor"
          ? { businessName: values.businessName.trim() }
          : {}),
        ...(role === "customer" ? { weddingDate: values.weddingDate } : {}),
        ...(profileImage && profileImage !== user.image
          ? { image: profileImage }
          : {}),
      })

      if (error) {
        setFeedback({
          tone: "error",
          text:
            error.message ?? "Could not save your changes. Please try again.",
        })
        return
      }

      setFeedback({ tone: "success", text: "Your profile has been updated." })
      router.refresh()
    } catch (error) {
      setFeedback({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Something went wrong while saving. Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
      <div className="border-b border-border/70 px-5 py-5 sm:px-6">
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Profile Settings
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          {content.formDescription}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-soft-foreground">
            {content.roleLabel}
          </span>
          {role === "vendor" ? (
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {vendorPlanLabel(normalizeVendorPlan(user.vendorPlan))}
            </span>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center">
          <Avatar className="size-16" size="lg">
            <AvatarImage
              src={image ?? undefined}
              alt={values.name || "Profile photo"}
            />
            <AvatarFallback className="bg-brand-soft text-base font-semibold text-brand-soft-foreground">
              {getInitials(values.name, user.email)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Profile Photo
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isProcessingPhoto}
              className="mt-2 h-8 rounded-full px-3"
              onClick={() => fileInputRef.current?.click()}
            >
              {isProcessingPhoto ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Camera className="size-3.5" />
              )}
              {isProcessingPhoto ? "Processing…" : "Upload New Photo"}
            </Button>
            <p className="mt-1.5 text-xs leading-4 text-muted-foreground">
              Stored securely with your account. PNG, JPG or WebP up to 5MB.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_PHOTO_TYPES.join(",")}
            className="sr-only"
            aria-label="Choose profile photo"
            onChange={handlePhotoChange}
          />
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="full-name">Full Name</Label>
            <Input
              id="full-name"
              name="fullName"
              autoComplete="name"
              required
              maxLength={80}
              value={values.name}
              onChange={(event) => setField("name", event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={user.email}
              readOnly
              disabled
              className="h-9"
            />
            <p className="text-xs leading-4 text-muted-foreground">
              Your sign-in email cannot be changed here.
            </p>
          </div>

          {role === "vendor" ? (
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="business-name">Business / Studio Name</Label>
              <Input
                id="business-name"
                name="businessName"
                maxLength={80}
                placeholder="e.g. Rosewood Gardens"
                value={values.businessName}
                onChange={(event) =>
                  setField("businessName", event.target.value)
                }
                className="h-9"
              />
            </div>
          ) : null}

          <div className="grid gap-1.5">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={32}
              placeholder="+1 (555) 123-4567"
              value={values.phone}
              onChange={(event) => setField("phone", event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="city">City / Location</Label>
            <Input
              id="city"
              name="city"
              autoComplete="address-level2"
              maxLength={80}
              placeholder="e.g. Napa Valley, CA"
              value={values.city}
              onChange={(event) => setField("city", event.target.value)}
              className="h-9"
            />
          </div>

          {role === "customer" ? (
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="wedding-date">Wedding Date</Label>
              <Input
                id="wedding-date"
                name="weddingDate"
                type="date"
                value={values.weddingDate}
                onChange={(event) =>
                  setField("weddingDate", event.target.value)
                }
                className="h-9"
              />
              <p className="text-xs leading-4 text-muted-foreground">
                Helps vendors check availability for your big day.
              </p>
            </div>
          ) : null}

          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="bio">{content.bioLabel}</Label>
            <Textarea
              id="bio"
              name="bio"
              rows={4}
              maxLength={BIO_MAX_LENGTH}
              placeholder={content.bioPlaceholder}
              value={values.bio}
              onChange={(event) => setField("bio", event.target.value)}
            />
            <p className="text-right text-xs text-muted-foreground">
              {values.bio.length}/{BIO_MAX_LENGTH}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:gap-4">
          <Button
            type="submit"
            disabled={isSaving || isProcessingPhoto}
            className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isSaving ? "Saving…" : "Save Changes"}
          </Button>

          {feedback ? (
            <p
              role={feedback.tone === "error" ? "alert" : "status"}
              className={cn(
                "flex items-center gap-2 text-sm",
                feedback.tone === "success"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive"
              )}
            >
              {feedback.tone === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <TriangleAlert className="size-4 shrink-0" />
              )}
              {feedback.text}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Changes are saved to your WeddingPlan account.
            </p>
          )}
        </div>
      </form>

      <div className="border-t border-border/70 px-5 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-foreground">
          Connected Accounts
        </h3>
        <p className="mt-1 mb-4 text-xs leading-5 text-muted-foreground">
          Link a social account to use it for future sign-ins.
        </p>
        <GoogleAccountLink callbackURL={`/dashboard/${role}/settings`} />
      </div>
    </section>
  )
}
