import type { Metadata } from 'next'

import { BookingsList } from '@/components/bookings-list'
import { PageHeading } from '@/components/page-heading'
import { requireUser } from '@/lib/auth'
import { normalizeSlot, type BookingItem, type Slot } from '@/lib/types'

export const metadata: Metadata = {
  title: 'My bookings',
  description: 'View and cancel your upcoming appointments.',
}

type BookingRow = {
  id: string
  created_at: string
  slots: Slot | Slot[] | null
}

export default async function BookingsPage() {
  const { supabase, user } = await requireUser('/bookings')

  const { data } = await supabase
    .from('bookings')
    .select('id, created_at, slots(id, date, start_time, end_time)')
    .eq('user_id', user.id)

  const bookings: BookingItem[] = ((data ?? []) as unknown as BookingRow[])
    .map((row) => ({
      id: row.id,
      created_at: row.created_at,
      slot: normalizeSlot(row.slots),
    }))
    .filter((booking): booking is BookingItem => booking.slot !== null)
    .sort((a, b) =>
      `${a.slot.date}T${a.slot.start_time}`.localeCompare(
        `${b.slot.date}T${b.slot.start_time}`,
      ),
    )

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-28 sm:px-6 sm:pt-12 md:pb-16">
      <PageHeading
        eyebrow="Your schedule"
        title="My bookings"
        description="Everything you have reserved. Cancel an upcoming booking any time — the slot opens up again for others."
      />
      <BookingsList bookings={bookings} />
    </main>
  )
}
