export type BookingStatus = "pending" | "accepted" | "declined"

export type CustomerBooking = {
  id: string
  serviceTitle: string
  vendorName: string
  eventDate: string | null
  status: BookingStatus
  createdAt: string
}

export type VendorBooking = {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  serviceTitle: string
  eventDate: string | null
  eventLocation: string
  message: string
  status: BookingStatus
  createdAt: string
}

export type BookingSummary = {
  total: number
  pending: number
  accepted: number
  declined: number
}

export type BookingFormState = {
  ok: boolean
  message: string
}
