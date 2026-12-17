export type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"

export type CustomerBooking = {
  id: string
  serviceId: string | null
  serviceTitle: string
  serviceImage: string | null
  vendorName: string
  eventDate: string | null
  eventLocation: string
  message: string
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
  rejected: number
  cancelled: number
}

export type BookingFormState = {
  ok: boolean
  message: string
}
