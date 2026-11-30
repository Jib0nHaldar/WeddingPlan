import type { Metadata } from "next"

import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Create your account | WeddingPlan",
  description:
    "Join WeddingPlan as a couple planning your wedding or a vendor offering curated services.",
}

type SignUpPageProps = {
  searchParams: Promise<{ role?: string | string[] }>
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams
  const roleParam = Array.isArray(params.role) ? params.role[0] : params.role
  const defaultRole = roleParam === "vendor" ? "vendor" : "customer"

  return <SignUpForm key={defaultRole} defaultRole={defaultRole} />
}
