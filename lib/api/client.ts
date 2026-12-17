import { ApiError, parseApiError } from "@/lib/api/errors"

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL

function authBase() {
  const base = process.env.NEXT_PUBLIC_BETTER_AUTH_URL
  if (base) {
    const trimmed = base.replace(/\/+$/, "")
    return trimmed.endsWith("/api/auth") ? trimmed : `${trimmed}/api/auth`
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/auth`
  }
  return null
}

export async function getApiToken(): Promise<string | null> {
  const base = authBase()
  if (!base) {
    return null
  }

  try {
    const response = await fetch(`${base}/token`, {
      credentials: "include",
      cache: "no-store",
    })
    if (!response.ok) {
      return null
    }
    const payload = (await response.json()) as { token?: string }
    return typeof payload.token === "string" ? payload.token : null
  } catch {
    return null
  }
}

function assertApiBase() {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.")
  }
  return apiBaseUrl
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const base = assertApiBase()
  const token = await getApiToken()
  const headers = new Headers(init.headers)

  if (init.body !== undefined && !(init.body instanceof FormData)) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json")
    }
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      headers,
      credentials: "include",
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

export async function apiUpload<T>(path: string, body: FormData): Promise<T> {
  const base = assertApiBase()
  const token = await getApiToken()
  const headers = new Headers()
  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(`${base}${path}`, {
      method: "POST",
      body,
      headers,
      credentials: "include",
    })
  } catch {
    throw new ApiError("We couldn't reach the server. Please try again.", 0, "NETWORK_ERROR")
  }

  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    throw parseApiError(payload, "The upload failed.", response.status)
  }
  return payload as T
}

export { authClient } from "@/lib/auth-client"
