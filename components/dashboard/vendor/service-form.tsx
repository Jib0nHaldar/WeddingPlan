"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { dataUrlToFile, fileToServiceImage } from "@/lib/profile-image"
import {
  isServiceCategory,
  serviceCategories,
  type ServiceCategory,
} from "@/lib/service-categories"
import { parseServiceDraft, SERVICE_LIMITS } from "@/lib/service-form"
import type { VendorServiceSummary } from "@/types/services"
import { cn } from "@/lib/utils"
import { apiFetch, apiUpload } from "@/lib/api/client"
import { toast } from "sonner"
import {
  activeServiceLimit,
  FREE_ACTIVE_SERVICE_LIMIT,
} from "@/lib/vendor-plan"
import type { VendorPlan } from "@/types/vendor-plan"

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

type Feedback = {
  tone: "success" | "error"
  text: string
}

type ServiceFormProps = {
  mode: "create" | "edit"
  service?: VendorServiceSummary
  plan?: VendorPlan
  activeCount?: number
}

export function ServiceForm({
  mode,
  service,
  plan,
  activeCount = 0,
}: ServiceFormProps) {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [name, setName] = React.useState(service?.name ?? "")
  const [category, setCategory] = React.useState<ServiceCategory | "">(
    service?.category ?? ""
  )
  const [price, setPrice] = React.useState(service ? String(service.price) : "")
  const [location, setLocation] = React.useState(service?.location ?? "")
  const [description, setDescription] = React.useState(
    service?.description ?? ""
  )
  const [images, setImages] = React.useState<string[]>(
    service?.images.slice(0, SERVICE_LIMITS.maxImages) ?? []
  )
  const [isUploading, setIsUploading] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)

  const limit = plan ? activeServiceLimit(plan) : null
  const atPlanLimit =
    mode === "create" && limit !== null && activeCount >= limit

  function handleCategoryChange(value: string | null) {
    if (value && isServiceCategory(value)) {
      setCategory(value)
    }
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file || images.length >= SERVICE_LIMITS.maxImages) {
      return
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      const message = "Please choose a PNG, JPG or WebP image."
      setFeedback({
        tone: "error",
        text: message,
      })
      toast.error("Image not accepted", { description: message })
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const message = "The image must be 5MB or smaller."
      setFeedback({ tone: "error", text: message })
      toast.error("Image not accepted", { description: message })
      return
    }

    setIsUploading(true)
    setFeedback(null)

    try {
      const preview = await fileToServiceImage(file)
      const upload = await dataUrlToFile(preview, "service-image.jpg")
      const body = new FormData()
      body.append("file", upload)

      const payload = await apiUpload<{ url: string }>("/uploads/image", body)
      const url = payload.url

      setImages((current) =>
        current.length >= SERVICE_LIMITS.maxImages ? current : [...current, url]
      )
      toast.success("Image uploaded", {
        description: "Your service image was added.",
      })
    } catch (error) {
      const message =
        error instanceof Error && error.message !== "Failed to fetch"
          ? error.message
          : "We couldn't upload that image. Please try again."
      setFeedback({
        tone: "error",
        text: message,
      })
      toast.error("Image upload failed", { description: message })
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting || isUploading) {
      return
    }

    if (atPlanLimit) {
      const message =
        "Upgrade to Premium or deactivate a service before publishing another one."
      setFeedback({
        tone: "error",
        text: message,
      })
      toast.error("Active service limit reached", { description: message })
      return
    }

    const parsed = parseServiceDraft({
      name,
      category,
      price: Number(price),
      location,
      description,
      images,
    })

    if (!parsed.ok) {
      setFeedback({ tone: "error", text: parsed.error })
      toast.error("Check your service details", {
        description: parsed.error,
      })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      await apiFetch(
        mode === "edit" && service ? `/services/${service.id}` : "/services",
        {
          method: mode === "edit" && service ? "PATCH" : "POST",
          body: JSON.stringify(parsed.value),
        }
      )

      const successMessage =
        mode === "edit"
          ? "Changes saved and sent for review. Taking you to your services…"
          : "Service submitted for review. Taking you to your services…"
      setFeedback({
        tone: "success",
        text: successMessage,
      })
      toast.success(mode === "edit" ? "Service updated" : "Service submitted", {
        description: successMessage,
      })
      router.push("/dashboard/vendor/services")
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while saving. Please try again."
      setFeedback({
        tone: "error",
        text: message,
      })
      toast.error("Could not save service", { description: message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {atPlanLimit ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-5 py-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="flex items-start gap-2">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            Your Free Plan includes {FREE_ACTIVE_SERVICE_LIMIT} active services.
            Deactivate a service or upgrade to Premium to publish another.
          </p>
          <Button
            className="h-9 shrink-0 rounded-full bg-amber-900 px-4 text-white hover:bg-amber-900/90 dark:bg-amber-200 dark:text-amber-950 dark:hover:bg-amber-200/90"
            nativeButton={false}
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            <Sparkles className="size-4" />
            Upgrade to Premium
          </Button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="border-b border-border/70 px-5 py-5 sm:px-6">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Service details
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            This is what couples see when they browse your listing. Keep it
            short and specific.
          </p>
        </div>

        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-6">
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="service-name">Service name</Label>
            <Input
              id="service-name"
              name="serviceName"
              required
              maxLength={SERVICE_LIMITS.nameMax}
              placeholder="e.g. Golden Hour Wedding Photography"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-9"
            />
            <p className="text-xs leading-4 text-muted-foreground">
              A clear name helps couples find the right service.
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="service-category">Service category</Label>
            <Select
              items={serviceCategories}
              value={category || null}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger id="service-category" className="h-9 w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {serviceCategories.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="service-price">Starting price (USD)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                $
              </span>
              <Input
                id="service-price"
                name="price"
                type="number"
                inputMode="numeric"
                min={1}
                max={SERVICE_LIMITS.maxPrice}
                step={1}
                required
                placeholder="1500"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="h-9 pl-7"
              />
            </div>
            <p className="text-xs leading-4 text-muted-foreground">
              A starting figure is enough — couples can ask for a quote.
            </p>
          </div>

          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="service-location">Location / coverage</Label>
            <Input
              id="service-location"
              name="location"
              required
              maxLength={SERVICE_LIMITS.locationMax}
              placeholder="e.g. Napa Valley, CA · up to 50 miles"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="h-9"
            />
          </div>

          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="service-description">Description</Label>
            <Textarea
              id="service-description"
              name="description"
              rows={5}
              required
              maxLength={SERVICE_LIMITS.descriptionMax}
              placeholder="Describe what is included, your style, and anything couples should know before booking."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>At least {SERVICE_LIMITS.descriptionMin} characters.</span>
              <span className="tabular-nums">
                {description.length}/{SERVICE_LIMITS.descriptionMax}
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="border-b border-border/70 px-5 py-5 sm:px-6">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Service images
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Upload up to {SERVICE_LIMITS.maxImages} images for your listing. The
            first image is used as the cover on your service cards and search
            results.
          </p>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border/70 bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={
                    index === 0
                      ? "Service cover image"
                      : `Service image ${index + 1}`
                  }
                  className="size-full object-cover"
                />
                {index === 0 ? (
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[0.65rem] font-medium text-white">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Remove service image ${index + 1}`}
                  className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}

            {images.length < SERVICE_LIMITS.maxImages ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground transition-colors outline-none hover:border-brand/40 hover:bg-brand-soft/40 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
              >
                {isUploading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ImagePlus className="size-5" />
                )}
                <span className="text-xs font-medium">
                  {isUploading ? "Uploading…" : "Upload image"}
                </span>
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            className="sr-only"
            aria-label="Choose a service image"
            onChange={handleImageChange}
          />

          <p className="mt-3 text-xs leading-4 text-muted-foreground">
            PNG, JPG or WebP, up to 5MB. Images are compressed and hosted
            automatically.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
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
              <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                {mode === "edit"
                  ? "Saving changes sends the listing back for review so couples only see verified services."
                  : "Your listing is reviewed by the WedPlan team before it goes live, so couples only see verified services."}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              variant="outline"
              nativeButton={false}
              className="h-9 rounded-full px-4"
              render={<Link href="/dashboard/vendor/services" />}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isUploading || atPlanLimit}
              className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : mode === "edit" ? (
                <Save className="size-4" />
              ) : (
                <Send className="size-4" />
              )}
              {isSubmitting
                ? "Saving…"
                : mode === "edit"
                  ? "Save changes"
                  : "Publish for review"}
            </Button>
          </div>
        </div>
      </section>
    </form>
  )
}
