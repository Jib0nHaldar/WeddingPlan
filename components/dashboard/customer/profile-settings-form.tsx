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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import { fileToProfileImage } from "@/lib/profile-image"
import { cn } from "@/lib/utils"

export type CustomerProfile = {
  name: string
  email: string
  image: string | null
  phone: string | null
  city: string | null
  weddingDate: string | null
  bio: string | null
}

const ACCEPTED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"]
const MAX_PHOTO_BYTES = 5 * 1024 * 1024

function getInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "WP"

  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

type Feedback = {
  tone: "success" | "error"
  text: string
}

export function ProfileSettingsForm({ user }: { user: CustomerProfile }) {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [name, setName] = React.useState(user.name)
  const [phone, setPhone] = React.useState(user.phone ?? "")
  const [city, setCity] = React.useState(user.city ?? "")
  const [weddingDate, setWeddingDate] = React.useState(user.weddingDate ?? "")
  const [bio, setBio] = React.useState(user.bio ?? "")
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)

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
      return
    }

    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      setFeedback({
        tone: "error",
        text: "Please choose a PNG, JPG or WebP image.",
      })
      event.target.value = ""
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setFeedback({
        tone: "error",
        text: "Profile photo must be 5MB or smaller.",
      })
      event.target.value = ""
      return
    }

    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setFeedback(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSaving) {
      return
    }

    const trimmedName = name.trim()

    if (!trimmedName) {
      setFeedback({ tone: "error", text: "Please enter your full name." })
      return
    }

    setIsSaving(true)
    setFeedback(null)

    try {
      let image: string | undefined

      if (photoFile) {
        try {
          image = await fileToProfileImage(photoFile)
        } catch {
          setFeedback({
            tone: "error",
            text: "Could not process that photo. Please choose another image.",
          })
          return
        }
      }

      const { error } = await authClient.updateUser({
        name: trimmedName,
        phone: phone.trim(),
        city: city.trim(),
        weddingDate,
        bio: bio.trim(),
        ...(image ? { image } : {}),
      })

      if (error) {
        setFeedback({
          tone: "error",
          text:
            error.message ?? "Could not save your changes. Please try again.",
        })
        return
      }

      setPhotoFile(null)
      setPhotoPreview(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }

      setFeedback({ tone: "success", text: "Your profile has been updated." })
      router.refresh()
    } catch {
      setFeedback({
        tone: "error",
        text: "Something went wrong while saving. Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
      <div className="border-b border-border/70 px-5 py-5 sm:px-6">
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          Your details
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Keep your contact information and wedding plans up to date so vendors
          know how to reach you. Your role is managed by the platform.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border/70 bg-muted/30 p-4 sm:flex-row sm:items-center">
          <Avatar className="size-16" size="lg">
            <AvatarImage
              src={photoPreview ?? user.image ?? undefined}
              alt={name || "Profile photo"}
            />
            <AvatarFallback className="bg-brand-soft text-base font-semibold text-brand-soft-foreground">
              {getInitials(name, user.email)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Profile photo
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 h-8 rounded-full px-3"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="size-3.5" />
              Change photo
            </Button>
            <p className="mt-1.5 text-xs leading-4 text-muted-foreground">
              PNG, JPG or WebP, up to 5MB. Saved with the rest of your profile.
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
            <Label htmlFor="full-name">Full name</Label>
            <Input
              id="full-name"
              name="fullName"
              autoComplete="name"
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="email">Email address</Label>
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

          <div className="grid gap-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={32}
              placeholder="+1 (555) 123-4567"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="wedding-date">Wedding date</Label>
            <Input
              id="wedding-date"
              name="weddingDate"
              type="date"
              value={weddingDate}
              onChange={(event) => setWeddingDate(event.target.value)}
              className="h-9"
            />
            <p className="text-xs leading-4 text-muted-foreground">
              Helps vendors check availability for your big day.
            </p>
          </div>

          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="city">City / location</Label>
            <Input
              id="city"
              name="city"
              autoComplete="address-level2"
              maxLength={80}
              placeholder="e.g. Napa Valley, CA"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="bio">About your wedding</Label>
            <Textarea
              id="bio"
              name="bio"
              rows={4}
              maxLength={500}
              placeholder="Share your venue ideas, guest count, or the style you are planning…"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
            />
            <p className="text-right text-xs text-muted-foreground">
              {bio.length}/500
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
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

          <Button
            type="submit"
            disabled={isSaving}
            className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </section>
  )
}
