import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AdminPanel } from '@/components/admin-panel'
import { PageHeading } from '@/components/page-heading'
import { requireUser } from '@/lib/auth'
import { todayISO } from '@/lib/format'
import { normalizeSlot, type AdminBooking, type Slot } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Admin',
  description: 'Publish time slots and review every booking.',
}

type RawBooking = {
  id: string
  created_at: string
  slots: Slot | Slot[] | null
  profiles: { email: string } | { email: string }[] | null
}

export default async function AdminPage() {
  const { supabase, isAdmin } = await requireUser('/admin')

  if (!isAdmin) {
    redirect('/')
  }

  const [slotsResult, bookingsResult] = await Promise.all([
    supabase
      .from('slots')
      .select('id, date, start_time, end_time')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true }),
    supabase
      .from('bookings')
      .select(
        'id, created_at, slots(id, date, start_time, end_time), profiles!bookings_user_id_fkey(email)',
      ),
  ])

  const slots = (slotsResult.data ?? []) as Slot[]

  const bookings: AdminBooking[] = (
    (bookingsResult.data ?? []) as unknown as RawBooking[]
  )
    .map((row) => {
      const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
      return {
        id: row.id,
        created_at: row.created_at,
        user_email: profile?.email ?? null,
        slot: normalizeSlot(row.slots),
      }
    })
    .filter((booking): booking is AdminBooking => booking.slot !== null)
    .sort((a, b) =>
      `${a.slot.date}T${a.slot.start_time}`.localeCompare(
        `${b.slot.date}T${b.slot.start_time}`,
      ),
    )

  const loadError = slotsResult.error || bookingsResult.error

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-28 sm:px-6 sm:pt-12 md:pb-16">
      <PageHeading
        eyebrow="Admin"
        title="Schedule control"
        description="Publish new time slots, retire old ones, and see who booked what."
      />
      {loadError && (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          Some schedule data could not be loaded. Refresh the page to try again.
        </p>
      )}
      <AdminPanel slots={slots} bookings={bookings} today={todayISO()} />
    </main>
  )
}
