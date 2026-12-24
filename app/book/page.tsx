import type { Metadata } from 'next'

import { BookingBoard } from '@/components/booking-board'
import { PageHeading } from '@/components/page-heading'
import { requireUser } from '@/lib/auth'
import { todayISO } from '@/lib/format'
import type { SlotAvailability } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Book a slot',
  description: 'Pick a day and an open time slot to book your appointment.',
}

export default async function BookPage() {
  const { supabase, user, isAdmin } = await requireUser('/book')

  const { data } = await supabase
    .from('slot_availability')
    .select('id, date, start_time, end_time, is_booked')
    .gte('date', todayISO())
    .order('date', { ascending: true })
    .order('start_time', { ascending: true })

  const slots = (data ?? []) as SlotAvailability[]

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-28 sm:px-6 sm:pt-12 md:pb-16">
      <PageHeading
        eyebrow="Booking"
        title="Choose a slot"
        description="Pick a day, then choose an open time. Booked times stay visible so you can see how the day fills up."
      />
      <BookingBoard slots={slots} userId={user.id} isAdmin={isAdmin} />
    </main>
  )
}
