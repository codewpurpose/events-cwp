import { PACIFIC, zoneOffsetMs } from './dates'
import type { CwpEvent } from './types'

const LOCALE = 'en-US'
const DAY = new Intl.DateTimeFormat(LOCALE, { timeZone: PACIFIC, weekday: 'short', month: 'short', day: 'numeric' })
const WEEKDAY = new Intl.DateTimeFormat(LOCALE, { timeZone: PACIFIC, weekday: 'short' })
const CLOCK = new Intl.DateTimeFormat(LOCALE, { timeZone: PACIFIC, hour: 'numeric', minute: '2-digit' })

/** ICU puts a narrow no-break space before AM/PM; plain spaces keep text predictable. */
const tidy = (text: string) => text.replace(/[  ]/g, ' ')
const clock = (date: Date) => tidy(CLOCK.format(date))

/** Calendar day ("2026-12-11") of an instant in a time zone. */
function dayKey(date: Date, timeZone: string = PACIFIC): string {
  return new Date(date.getTime() + zoneOffsetMs(date, timeZone)).toISOString().slice(0, 10)
}

/** The end is exclusive, so the event's last moment is 1 ms before it. */
const lastMoment = (end: Date) => new Date(end.getTime() - 1)

function spansDays(event: CwpEvent): event is CwpEvent & { start: Date; end: Date } {
  if (!event.start || !event.end) return false
  if (!event.allDay && !event.endKnown) return false
  return dayKey(event.start) !== dayKey(lastMoment(event.end))
}

/** "Fri, Dec 11", or "Fri, Dec 11 – Sun, Dec 13" for multi-day events. Pacific dates. */
export function formatEventDate(event: CwpEvent): string {
  if (!event.start) return event.dateLabel || 'Date TBA'
  const first = tidy(DAY.format(event.start))
  return spansDays(event) ? `${first} – ${tidy(DAY.format(lastMoment(event.end)))}` : first
}

/** "6:00 PM PT", "11:00 AM – 12:30 PM PT", "Fri 6:00 PM – Sun 8:00 PM PT" or "All day". */
export function formatEventTime(event: CwpEvent): string {
  if (!event.start) return event.timeLabel || 'Time TBA'
  if (event.allDay) return 'All day'
  if (!event.endKnown || !event.end) return `${clock(event.start)} PT`
  if (spansDays(event)) {
    return `${WEEKDAY.format(event.start)} ${clock(event.start)} – ${WEEKDAY.format(event.end)} ${clock(event.end)} PT`
  }
  return `${clock(event.start)} – ${clock(event.end)} PT`
}

export interface DateBadge {
  readonly month: string
  readonly day: string
  readonly weekday: string
}

/** Month, day and weekday of the Pacific start date, for calendar-style badges. */
export function dateBadge(event: CwpEvent): DateBadge | null {
  if (!event.start) return null
  const parts = DAY.formatToParts(event.start)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return { month: pick('month'), day: pick('day'), weekday: pick('weekday') }
}

/**
 * The start time in the visitor's time zone ("9:00 PM EST", or "Sat 7:30 AM GMT+5:30" when
 * it falls on another day). Null when they're already on Pacific time or it can't be worked out.
 */
export function formatLocalTime(event: CwpEvent, timeZone: string): string | null {
  if (!event.start || event.allDay) return null
  try {
    if (zoneOffsetMs(event.start, timeZone) === zoneOffsetMs(event.start, PACIFIC)) return null
    const time = new Intl.DateTimeFormat(LOCALE, { timeZone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
    const sameDay = dayKey(event.start, timeZone) === dayKey(event.start)
    const weekday = sameDay ? '' : `${new Intl.DateTimeFormat(LOCALE, { timeZone, weekday: 'short' }).format(event.start)} `
    return tidy(`${weekday}${time.format(event.start)}`)
  } catch {
    // Unknown or unsupported time zone: just show Pacific time.
    return null
  }
}

/** The visitor's IANA time zone, or Pacific if the browser won't say. */
export function visitorTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || PACIFIC
  } catch {
    return PACIFIC
  }
}
