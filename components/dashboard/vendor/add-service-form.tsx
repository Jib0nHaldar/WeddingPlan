"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Send,
  ShieldCheck,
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
import { fileToServiceImage } from "@/lib/profile-image"
import {
  isServiceCategory,
  serviceCategories,
  type ServiceCategory,
} from "@/lib/service-categories"
import { parseServiceDraft, SERVICE_LIMITS } from "@/lib/service-form"
import { cn } from "@/lib/utils"
import { createVendorService } from "@/lib/vendor-service-actions"

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

type Feedback = {
  tone: "success" | "error"
  text: string
}

export function AddServiceForm() {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [name, setName] = React.useState("")
  const [category, setCategory] = React.useState<ServiceCategory | "">("")
  const [price, setPrice] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [images, setImages] = React.useState<string[]>([])
  const [isProcessingImages, setIsProcessingImages] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)

  function handleCategoryChange(value: string | null) {
    if (value && isServiceCategory(value)) {
      setCategory(value)
    }
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, position) => position !== index))
  }

  async function handleImagesChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""

    if (files.length === 0) {
      return
    }

    const remaining = SERVICE_LIMITS.maxImages - images.length

    if (remaining <= 0) {
      setFeedback({
        tone: "error",
        text: `You can add up to ${SERVICE_LIMITS.maxImages} photos.`,
      })
      return
    }

    setIsProcessingImages(true)
    setFeedback(null)

    try {
      const processed: string[] = []

      for (const file of files.slice(0, remaining)) {
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          setFeedback({
            tone: "error",
            text: "Please choose PNG, JPG or WebP photos.",
          })
          continue
        }

        if (file.size > MAX_IMAGE_BYTES) {
          setFeedback({
            tone: "error",
            text: "Each photo must be 5MB or smaller.",
          })
          continue
        }

        try {
          processed.push(await fileToServiceImage(file))
        } catch {
          setFeedback({
            tone: "error",
            text: "Could not process one of those photos. Please try another.",
          })
        }
      }

      if (processed.length > 0) {
        setImages((current) =>
          [...current, ...processed].slice(0, SERVICE_LIMITS.maxImages)
        )
      }
    } finally {
      setIsProcessingImages(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting || isProcessingImages) {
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
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const result = await createVendorService(parsed.value)

      if (!result.ok) {
        setFeedback({ tone: "error", text: result.error })
        return
      }

      setFeedback({
        tone: "success",
        text: "Service submitted for review. Taking you to your services…",
      })
      router.push("/dashboard/vendor/services")
      router.refresh()
    } catch {
      setFeedback({
        tone: "error",
        text: "Something went wrong while saving. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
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
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Photos
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
              Optional
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Add up to {SERVICE_LIMITS.maxImages} photos of your work. The first
            photo becomes the cover of your listing.
          </p>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <div
                key={index}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border/70 bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={`Service photo ${index + 1}`}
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
                  aria-label={`Remove photo ${index + 1}`}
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
                disabled={isProcessingImages}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground transition-colors outline-none hover:border-brand/40 hover:bg-brand-soft/40 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
              >
                {isProcessingImages ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ImagePlus className="size-5" />
                )}
                <span className="text-xs font-medium">
                  {isProcessingImages ? "Processing…" : "Add photos"}
                </span>
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            multiple
            className="sr-only"
            aria-label="Choose service photos"
            onChange={handleImagesChange}
          />

          <p className="mt-3 text-xs leading-4 text-muted-foreground">
            PNG, JPG or WebP, up to 5MB each. Photos are resized automatically.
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
                Your listing is reviewed by the WeddingPlan team before it goes
                live, so couples only see verified services.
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
              disabled={isSubmitting || isProcessingImages}
              className="h-9 rounded-full bg-brand px-4 text-brand-foreground hover:bg-brand/90"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {isSubmitting ? "Publishing…" : "Publish for review"}
            </Button>
          </div>
        </div>
      </section>
    </form>
  )
}
