export class ApiError extends Error {
  status: number
  code: string | null

  constructor(message: string, status: number, code: string | null = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
  }
}

export function parseApiError(payload: unknown, fallback: string, status: number) {
  if (typeof payload === "object" && payload !== null && "error" in payload) {
    const error = (payload as { error?: unknown }).error
    if (typeof error === "object" && error !== null) {
      const message = (error as { message?: unknown }).message
      const code = (error as { code?: unknown }).code
      return new ApiError(
        typeof message === "string" ? message : fallback,
        status,
        typeof code === "string" ? code : null
      )
    }
    if (typeof error === "string") {
      return new ApiError(error, status)
    }
  }
  return new ApiError(fallback, status)
}
