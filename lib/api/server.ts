import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { ApiError, parseApiError } from "@/lib/api/errors"

function apiBase() {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(
    /\/+$/,
    ""
  )
}

export async function getServerApiToken(): Promise<string | null> {
  try {
    const result = await auth.api.getToken({ headers: await headers() })
    const token = (result as { token?: unknown } | undefined)?.token
    return typeof token === "string" ? token : null
  } catch {
    return null
  }
}

export async function serverApiFetch<T>(
  path: string,
  init: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token: explicitToken, ...requestInit } = init
  const token =
    explicitToken === undefined ? await getServerApiToken() : explicitToken
    console.log(token, "token")
  const requestHeaders = new Headers(requestInit.headers)
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`)
  }
  if (requestInit.body !== undefined && !(requestInit.body instanceof FormData)) {
    if (!requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json")
    }
  }

  let response: Response
  try {
    response = await fetch(`${apiBase()}${path}`, {
      ...requestInit,
      headers: requestHeaders,
      cache: "no-store",
    })
  } catch {
    throw new ApiError("We couldn't reach the server. Please try again.", 0, "NETWORK_ERROR")
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    throw parseApiError(payload, "The request failed.", response.status)
  }
  return payload as T
}
