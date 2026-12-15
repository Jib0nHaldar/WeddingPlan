import type { Metadata } from "next"

import { SignInForm } from "@/components/auth/sign-in-form"

export const metadata: Metadata = {
  title: "Sign in | WeddingPlan",
  description: "Sign in to your WeddingPlan account.",
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackURL?: string | string[]
    error?: string | string[]
  }>
}) {
  const params = await searchParams
  const requestedCallback = Array.isArray(params.callbackURL)
    ? params.callbackURL[0]
    : params.callbackURL
  const callbackURL =
    requestedCallback?.startsWith("/") &&
    !requestedCallback.startsWith("//") &&
    !requestedCallback.includes("\\")
      ? requestedCallback
      : "/"
  const requestedError = Array.isArray(params.error)
    ? params.error[0]
    : params.error

  return (
    <SignInForm
      callbackURL={callbackURL}
      googleAccountConflict={requestedError === "google-account-not-linked"}
    />
  )
}
