// Slot dates and times are stored as Postgres date/time values without a
// timezone, so they are formatted as calendar values (UTC) to avoid shifting.

export function parseDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function formatWeekdayShort(date: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(
    parseDate(date),
  )
}

export function formatDayNumber(date: string): string {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: 'UTC' }).format(
    parseDate(date),
  )
}

export function formatMonthShort(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(
    parseDate(date),
  )
}

export function formatDateLong(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseDate(date))
}

export function formatDateMedium(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parseDate(date))
}

export function formatTime(value: string): string {
  const [hourPart, minutePart = '00'] = value.split(':')
  const hour = Number(hourPart)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${minutePart.slice(0, 2)} ${suffix}`
}

export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`
}

export function formatDuration(start: string, end: string): string {
  const [startHour, startMinute = '0'] = start.split(':')
  const [endHour, endMinute = '0'] = end.split(':')
  const minutes = Number(endHour) * 60 + Number(endMinute) - (Number(startHour) * 60 + Number(startMinute))
  if (minutes <= 0) return ''
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours && rest) return `${hours} hr ${rest} min`
  if (hours) return `${hours} hr`
  return `${rest} min`
}

export function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
