'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, CalendarX2, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import {
  formatDateLong,
  formatDayNumber,
  formatMonthShort,
  formatTimeRange,
  formatTimestamp,
  formatWeekdayShort,
  todayISO,
} from '@/lib/format'
import type { BookingItem } from '@/lib/types'

export function BookingsList({ bookings }: { bookings: BookingItem[] }) {
  const router = useRouter()
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const today = todayISO()
  const upcoming = bookings.filter((booking) => booking.slot.date >= today)
  const past = bookings.filter((booking) => booking.slot.date < today)

  const handleCancel = async (bookingId: string) => {
    setPendingId(bookingId)
    setError(null)

    const supabase = createClient()
    const { error: deleteError } = await supabase
      .from('bookings')
      .delete()
      .eq('id', bookingId)

    if (deleteError) {
      setError('We could not cancel that booking. Please try again.')
      setPendingId(null)
      return
    }

    setConfirmingId(null)
    setPendingId(null)
    router.refresh()
  }

  if (bookings.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-secondary text-primary">
          <CalendarX2 className="size-5" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold tracking-tight">No bookings yet</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          When you reserve a slot it will show up here, with the option to cancel it.
        </p>
        <Link
          href="/book"
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Book a slot
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    )
  }

  return (
    <div className="mt-8 flex flex-col gap-8">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <section aria-labelledby="upcoming-heading">
        <h2
          id="upcoming-heading"
          className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
        >
          Upcoming
        </h2>

        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-border bg-card px-5 py-6 text-sm text-muted-foreground">
            No upcoming bookings.{' '}
            <Link href="/book" className="font-medium text-primary underline-offset-4 hover:underline">
              Find an open slot
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {upcoming.map((booking) => {
              const isConfirming = confirmingId === booking.id
              const isPending = pendingId === booking.id

              return (
                <li
                  key={booking.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-secondary px-2 py-2.5 leading-none">
                        <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                          {formatWeekdayShort(booking.slot.date)}
                        </span>
                        <span className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                          {formatDayNumber(booking.slot.date)}
                        </span>
                        <span className="mt-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                          {formatMonthShort(booking.slot.date)}
                        </span>
                      </span>
                      <div>
                        <p className="font-mono text-base font-medium">
                          {formatTimeRange(booking.slot.start_time, booking.slot.end_time)}
                        </p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {formatDateLong(booking.slot.date)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Booked {formatTimestamp(booking.created_at)}
                        </p>
                      </div>
                    </div>

                    {isConfirming ? (
                      <div className="flex flex-col gap-2 sm:items-end">
                        <p className="text-sm font-medium">Cancel this booking?</p>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="destructive"
                            size="lg"
                            className="h-9 rounded-lg px-3.5"
                            onClick={() => handleCancel(booking.id)}
                            disabled={isPending}
                          >
                            {isPending ? 'Cancelling…' : 'Yes, cancel'}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            className="h-9 rounded-lg px-3.5"
                            onClick={() => setConfirmingId(null)}
                            disabled={isPending}
                          >
                            Keep it
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="h-10 rounded-xl px-4"
                        onClick={() => {
                          setConfirmingId(booking.id)
                          setError(null)
                        }}
                      >
                        <X className="size-4" aria-hidden />
                        Cancel booking
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-heading">
          <h2
            id="past-heading"
            className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
          >
            Past
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {past.map((booking) => (
              <li
                key={booking.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
              >
                <span>
                  {formatDateLong(booking.slot.date)} ·{' '}
                  <span className="font-mono">
                    {formatTimeRange(booking.slot.start_time, booking.slot.end_time)}
                  </span>
                </span>
                <span className="font-mono text-[11px] tracking-wider uppercase">Done</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
