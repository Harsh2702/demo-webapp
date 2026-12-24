export type UserRole = 'user' | 'admin'

export type Profile = {
  id: string
  email: string
  role: UserRole
}

export type Slot = {
  id: string
  date: string
  start_time: string
  end_time: string
}

export type SlotAvailability = Slot & {
  is_booked: boolean
}

export type BookingItem = {
  id: string
  created_at: string
  slot: Slot
}

export type AdminBooking = {
  id: string
  created_at: string
  user_email: string | null
  slot: Slot
}

export function normalizeSlot(value: Slot | Slot[] | null | undefined): Slot | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}
