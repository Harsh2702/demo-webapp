'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { CalendarPlus, Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import {
  formatDateLong,
  formatDateMedium,
  formatTimeRange,
  formatTimestamp,
} from '@/lib/format'
import type { AdminBooking, Slot } from '@/lib/types'
import { cn } from '@/lib/utils'

type SlotGroup = {
  date: string
  slots: Slot[]
}

function groupByDate(slots: Slot[]): SlotGroup[] {
  const groups: SlotGroup[] = []
  for (const slot of slots) {
    const last = groups[groups.length - 1]
    if (last && last.date === slot.date) {
      last.slots.push(slot)
    } else {
      groups.push({ date: slot.date, slots: [slot] })
    }
  }
  return groups
}

export function AdminPanel({
  slots,
  bookings,
  today,
}: {
  slots: Slot[]
  bookings: AdminBooking[]
  today: string
}) {
  const router = useRouter()
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('09:30')
  const [formError, setFormError] = useState<string | null>(null)
  const [formMessage, setFormMessage] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [listError, setListError] = useState<string | null>(null)

  const bookingBySlot = new Map<string, AdminBooking>()
  for (const booking of bookings) {
    bookingBySlot.set(booking.slot.id, booking)
  }

  const groups = groupByDate(slots)

  const handleAddSlot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setFormMessage(null)

    if (!date) {
      setFormError('Choose a date for the slot.')
      return
    }
    if (date < today) {
      setFormError('Pick today or a future date.')
      return
    }
    if (!startTime || !endTime) {
      setFormError('Set both a start and an end time.')
      return
    }
    if (endTime <= startTime) {
      setFormError('The end time must be after the start time.')
      return
    }

    setCreating(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('slots')
      .insert({ date, start_time: startTime, end_time: endTime })
    setCreating(false)

    if (error) {
      if (error.code === '23505') {
        setFormError('A slot with that date and start time already exists.')
      } else if (error.code === '23514') {
        setFormError('The end time must be after the start time.')
      } else if (error.code === '42501') {
        setFormError('Your account does not have permission to add slots.')
      } else {
        setFormError('Could not add that slot. Please try again.')
      }
      return
    }

    setFormMessage(`Added ${formatDateMedium(date)}, ${formatTimeRange(startTime, endTime)}.`)
    setStartTime('')
    setEndTime('')
    router.refresh()
  }

  const handleDeleteSlot = async (slotId: string) => {
    setDeletingId(slotId)
    setListError(null)

    const supabase = createClient()
    const { error } = await supabase.from('slots').delete().eq('id', slotId)
    setDeletingId(null)

    if (error) {
      setListError(
        error.code === '42501'
          ? 'Your account does not have permission to remove slots.'
          : 'Could not remove that slot. Please try again.',
      )
      return
    }

    setConfirmId(null)
    router.refresh()
  }

  return (
    <div className="mt-8 flex flex-col gap-6">
      <section
        aria-labelledby="add-slot-heading"
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <CalendarPlus className="size-5" aria-hidden />
          </span>
          <div>
            <h2 id="add-slot-heading" className="text-lg font-semibold tracking-tight">
              Add a time slot
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Slots become bookable as soon as you add them.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddSlot}
          className="mt-5 grid gap-4 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="slot-date">Date</Label>
            <Input
              id="slot-date"
              type="date"
              min={today}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={formError ? true : undefined}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slot-start">Start</Label>
            <Input
              id="slot-start"
              type="time"
              step={900}
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              aria-invalid={formError ? true : undefined}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slot-end">End</Label>
            <Input
              id="slot-end"
              type="time"
              step={900}
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              aria-invalid={formError ? true : undefined}
            />
          </div>
          <Button
            type="submit"
            disabled={creating}
            className="h-11 rounded-xl px-5 text-[0.95rem]"
          >
            {creating ? 'Adding…' : 'Add slot'}
            {!creating && <Plus className="size-4" aria-hidden />}
          </Button>
        </form>

        {formError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            {formError}
          </p>
        )}
        {formMessage && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-primary/20 bg-secondary px-3 py-2.5 text-sm text-secondary-foreground"
          >
            {formMessage}
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section
          aria-labelledby="slots-heading"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="slots-heading" className="text-lg font-semibold tracking-tight">
              Published slots
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {slots.length} total
            </span>
          </div>

          {listError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {listError}
            </p>
          )}

          {groups.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              No slots yet. Add your first slot above.
            </p>
          ) : (
            <div className="mt-5 flex flex-col gap-5">
              {groups.map((group) => (
                <div key={group.date}>
                  <h3 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                    {formatDateLong(group.date)}
                  </h3>
                  <ul className="mt-2 flex flex-col gap-2">
                    {group.slots.map((slot) => {
                      const booking = bookingBySlot.get(slot.id)
                      const isConfirming = confirmId === slot.id
                      const isDeleting = deletingId === slot.id
                      const slotLabel = `${formatDateMedium(group.date)} ${formatTimeRange(
                        slot.start_time,
                        slot.end_time,
                      )}`

                      return (
                        <li
                          key={slot.id}
                          className="rounded-xl border border-border bg-background px-3.5 py-3"
                        >
                          {isConfirming ? (
                            <div className="flex flex-col gap-3">
                              <p className="text-sm leading-relaxed">
                                {booking ? (
                                  <>
                                    Remove this slot? This also cancels{' '}
                                    <span className="font-medium">
                                      {booking.user_email ?? 'a user'}
                                    </span>
                                    &apos;s booking.
                                  </>
                                ) : (
                                  'Remove this slot?'
                                )}
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="lg"
                                  className="h-9 rounded-lg px-3.5"
                                  onClick={() => handleDeleteSlot(slot.id)}
                                  disabled={isDeleting}
                                >
                                  {isDeleting ? 'Removing…' : 'Remove slot'}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="lg"
                                  className="h-9 rounded-lg px-3.5"
                                  onClick={() => setConfirmId(null)}
                                  disabled={isDeleting}
                                >
                                  Keep
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-mono text-sm font-medium">
                                  {formatTimeRange(slot.start_time, slot.end_time)}
                                </p>
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <span
                                    className={cn(
                                      'size-1.5 shrink-0 rounded-full',
                                      booking ? 'bg-highlight' : 'bg-primary',
                                    )}
                                    aria-hidden
                                  />
                                  <span className="truncate">
                                    {booking
                                      ? `Booked · ${booking.user_email ?? 'unknown user'}`
                                      : 'Open'}
                                  </span>
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-lg"
                                aria-label={`Remove slot ${slotLabel}`}
                                className="shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                                onClick={() => {
                                  setConfirmId(slot.id)
                                  setListError(null)
                                }}
                              >
                                <Trash2 className="size-4" aria-hidden />
                              </Button>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          aria-labelledby="bookings-heading"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="bookings-heading" className="text-lg font-semibold tracking-tight">
              All bookings
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {bookings.length} total
            </span>
          </div>

          {bookings.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              No bookings yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {bookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {formatDateMedium(booking.slot.date)}{' '}
                      <span className="font-mono font-normal text-muted-foreground">·</span>{' '}
                      <span className="font-mono">
                        {formatTimeRange(booking.slot.start_time, booking.slot.end_time)}
                      </span>
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs text-muted-foreground"
                      title={booking.user_email ?? undefined}
                    >
                      {booking.user_email ?? 'Unknown user'}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    Booked {formatTimestamp(booking.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
