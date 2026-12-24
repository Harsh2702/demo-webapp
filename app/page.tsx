import Link from 'next/link'
import { ArrowRight, CalendarDays, Check, Clock } from 'lucide-react'

import { getSession } from '@/lib/auth'
import {
  formatDateMedium,
  formatDuration,
  formatTime,
  todayISO,
} from '@/lib/format'
import type { SlotAvailability } from '@/lib/types'

const STEPS = [
  {
    title: 'Pick a day',
    body: 'Every date with open times is listed, alongside how many slots are still free.',
    icon: CalendarDays,
  },
  {
    title: 'Choose a time',
    body: 'Open slots show exactly when they start and end, so there are no surprises.',
    icon: Clock,
  },
  {
    title: 'Confirm',
    body: 'One tap locks it in. Your booking appears under My bookings right away.',
    icon: Check,
  },
]

export default async function HomePage() {
  const { supabase, user } = await getSession()

  const { data } = await supabase
    .from('slot_availability')
    .select('id, date, start_time, end_time, is_booked')
    .gte('date', todayISO())
    .eq('is_booked', false)
    .order('date', { ascending: true })
    .order('start_time', { ascending: true })
    .limit(4)

  const nextSlots = (data ?? []) as SlotAvailability[]

  return (
    <main className="pb-28 md:pb-16">
      <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
        <div className="flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            Appointment booking
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Reserve a time that fits your day.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
            Browse open slots, pick the one that works, and it&apos;s locked in. Change your
            mind later? Cancel from your bookings in a tap.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/book"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-[0.95rem] font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Book a slot
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={user ? '/bookings' : '/signup'}
              className="inline-flex h-12 items-center rounded-xl border border-border bg-card px-6 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {user ? 'My bookings' : 'Create an account'}
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">Free to use · Cancel any time</p>
        </div>

        <aside
          aria-label="Next available slots"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold tracking-tight">Next available</h2>
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
              Live schedule
            </span>
          </div>

          {nextSlots.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              No open slots published yet. Check back soon.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col">
              {nextSlots.map((slot) => (
                <li
                  key={slot.id}
                  className="border-t border-dashed border-border first:border-t-0"
                >
                  <Link
                    href="/book"
                    className="group flex items-center justify-between gap-4 rounded-lg px-2 py-3.5 transition-colors hover:bg-muted/60"
                  >
                    <span className="flex flex-col leading-tight">
                      <span className="text-sm font-medium text-foreground">
                        {formatDateMedium(slot.date)}
                      </span>
                      <span className="mt-0.5 text-xs text-muted-foreground">
                        {formatDuration(slot.start_time, slot.end_time)} slot
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium text-foreground">
                        {formatTime(slot.start_time)}
                      </span>
                      <ArrowRight
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 text-xs text-muted-foreground">
            Times update as slots are booked.
          </p>
        </aside>
      </section>

      <section aria-labelledby="how-heading" className="border-t border-border/70 bg-card/60">
        <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6">
          <h2 id="how-heading" className="text-sm font-semibold tracking-tight">
            How booking works
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <li
                  key={step.title}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-4.5" aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold tracking-tight">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                    {step.body}
                  </p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 pt-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-7 text-primary-foreground sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-balance">
              Ready when you are.
            </h2>
            <p className="mt-1.5 text-sm text-primary-foreground/75">
              Find an open slot and confirm it in under a minute.
            </p>
          </div>
          <Link
            href="/book"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-card/90 focus-visible:ring-2 focus-visible:ring-highlight focus-visible:outline-none"
          >
            Book a slot
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </main>
  )
}
