'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, CalendarDays, Check } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import {
  formatDateLong,
  formatDayNumber,
  formatMonthShort,
  formatTime,
  formatTimeRange,
  formatWeekdayShort,
} from '@/lib/format'
import type { SlotAvailability } from '@/lib/types'
import { cn } from '@/lib/utils'

type SlotGroup = {
  date: string
  slots: SlotAvailability[]
}

function groupByDate(slots: SlotAvailability[]): SlotGroup[] {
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

function countOpen(group: SlotGroup | undefined) {
  return group ? group.slots.filter((slot) => !slot.is_booked).length : 0
}

export function BookingBoard({
  slots,
  userId,
  isAdmin,
}: {
  slots: SlotAvailability[]
  userId: string
  isAdmin: boolean
}) {
  const router = useRouter()
  const groups = groupByDate(slots)
  const firstOpenGroup = groups.find((group) => countOpen(group) > 0)

  const [activeDate, setActiveDate] = useState<string | null>(
    firstOpenGroup?.date ?? groups[0]?.date ?? null,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<SlotAvailability | null>(null)

  const activeGroup = groups.find((group) => group.date === activeDate) ?? groups[0]
  const selected = slots.find((slot) => slot.id === selectedId && !slot.is_booked) ?? null

  const chooseDate = (date: string) => {
    setActiveDate(date)
    setSelectedId(null)
    setError(null)
  }

  const handleConfirm = async () => {
    if (!selected || submitting) return

    setSubmitting(true)
    setError(null)

    const supabase = createClient()
    const { error: insertError } = await supabase
      .from('bookings')
      .insert({ user_id: userId, slot_id: selected.id })

    if (insertError) {
      if (insertError.code === '23505') {
        setError('That slot was just booked by someone else. Pick another open time.')
      } else if (insertError.code === '23503') {
        setError('That slot is no longer available. Please pick another time.')
      } else if (insertError.code === '42501') {
        setError('Your session has expired. Sign in again to finish booking.')
      } else {
        setError('We could not confirm that booking. Please try again.')
      }
      setSelectedId(null)
      setSubmitting(false)
      router.refresh()
      return
    }

    setConfirmed(selected)
    setSelectedId(null)
    setSubmitting(false)
    router.refresh()
  }

  if (confirmed) {
    return (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">
              Confirmed
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              You&apos;re booked.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatDateLong(confirmed.date)} ·{' '}
              <span className="font-mono font-medium text-foreground">
                {formatTimeRange(confirmed.start_time, confirmed.end_time)}
              </span>
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/bookings"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            View my bookings
          </Link>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-11 rounded-xl px-5"
            onClick={() => setConfirmed(null)}
          >
            Book another slot
          </Button>
        </div>
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-secondary text-primary">
          <CalendarDays className="size-5" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold tracking-tight">No slots to book yet</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isAdmin
            ? 'Publish a few time slots from the admin panel and they will show up here.'
            : 'Nothing has been published for booking yet. Check back soon.'}
        </p>
        {isAdmin && (
          <Link
            href="/admin"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open admin panel
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[18rem_1fr] lg:items-start lg:gap-8">
      <section aria-label="Choose a day" className="min-w-0">
        <h2 className="hidden font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:block">
          Choose a day
        </h2>
        <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] min-w-0 gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:w-full sm:px-0 lg:mt-3 lg:flex-col lg:overflow-visible lg:pb-0">
          {groups.map((group) => {
            const active = group.date === activeGroup?.date
            const open = countOpen(group)
            return (
              <button
                key={group.date}
                type="button"
                aria-pressed={active}
                aria-label={`${formatDateLong(group.date)}, ${
                  open === 0 ? 'fully booked' : `${open} open`
                }`}
                onClick={() => chooseDate(group.date)}
                className={cn(
                  'flex min-w-[9rem] shrink-0 items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:w-full',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:border-primary/40 hover:bg-muted/60',
                )}
              >
                <span className="flex flex-col leading-none">
                  <span
                    className={cn(
                      'font-mono text-[10px] tracking-wider uppercase',
                      active ? 'text-primary-foreground/70' : 'text-muted-foreground',
                    )}
                  >
                    {formatWeekdayShort(group.date)}
                  </span>
                  <span className="mt-1 text-xl font-semibold tracking-tight">
                    {formatDayNumber(group.date)}
                  </span>
                </span>
                <span className="flex flex-col leading-none">
                  <span
                    className={cn(
                      'text-xs font-medium',
                      active ? 'text-primary-foreground' : 'text-foreground',
                    )}
                  >
                    {formatMonthShort(group.date)}
                  </span>
                  <span
                    className={cn(
                      'mt-1.5 text-[11px]',
                      active ? 'text-primary-foreground/75' : 'text-muted-foreground',
                    )}
                  >
                    {open === 0 ? 'Fully booked' : `${open} open`}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="min-w-0">
        <section
          aria-label="Available times"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-lg font-semibold tracking-tight">
              {activeGroup ? formatDateLong(activeGroup.date) : ''}
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {countOpen(activeGroup)} open
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {activeGroup?.slots.map((slot) => {
              const isSelected = selected?.id === slot.id
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={slot.is_booked || submitting}
                  aria-pressed={isSelected}
                  aria-label={`${formatTime(slot.start_time)} to ${formatTime(slot.end_time)}${
                    slot.is_booked ? ', booked' : ''
                  }`}
                  onClick={() => {
                    setSelectedId(isSelected ? null : slot.id)
                    setError(null)
                  }}
                  className={cn(
                    'flex flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    slot.is_booked
                      ? 'cursor-not-allowed border-dashed border-border bg-muted/40 text-muted-foreground'
                      : isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background hover:border-primary/50 hover:bg-muted/50',
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-mono text-base font-medium',
                        slot.is_booked && 'line-through',
                      )}
                    >
                      {formatTime(slot.start_time)}
                    </span>
                    {slot.is_booked ? (
                      <span className="text-[11px] font-medium tracking-wide uppercase">
                        Booked
                      </span>
                    ) : isSelected ? (
                      <Check className="size-4" aria-hidden />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      'text-xs',
                      isSelected ? 'text-primary-foreground/75' : 'text-muted-foreground',
                    )}
                  >
                    until {formatTime(slot.end_time)}
                  </span>
                </button>
              )
            })}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </section>

        <div className="sticky bottom-20 z-20 mt-6 md:bottom-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/95 p-4 shadow-lg shadow-foreground/5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <CalendarDays className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">
                  {selected ? formatDateLong(selected.date) : 'Pick a time to continue'}
                </p>
                <p className="font-mono text-sm font-medium">
                  {selected
                    ? formatTimeRange(selected.start_time, selected.end_time)
                    : '—'}
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={!selected || submitting}
              className="h-11 w-full rounded-xl px-6 text-[0.95rem] sm:w-auto"
            >
              {submitting ? 'Confirming…' : 'Confirm booking'}
              {!submitting && <ArrowRight className="size-4" aria-hidden />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
