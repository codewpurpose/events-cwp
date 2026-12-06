import { PACIFIC, zoneOffsetMs } from './dates'
import type { CwpEvent } from './types'

const GOOGLE_CALENDAR = 'https://calendar.google.com/calendar/render'
export const DEFAULT_LOCATION = 'Online · CodeWithPurpose Discord'
const UID_DOMAIN = 'codewithpurpose.org'
const MAX_LINE_OCTETS = 75
const REVOKE_DELAY_MS = 1000

/** 2026-12-12T02:00:00.000Z → 20261212T020000Z */
const utcStamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/** The Pacific calendar date of an instant, as 20261211 (for all-day events). */
const pacificDateStamp = (date: Date) =>
  new Date(date.getTime() + zoneOffsetMs(date, PACIFIC)).toISOString().slice(0, 10).replace(/-/g, '')

function calendarDetails(event: CwpEvent): string {
  return [event.description, event.rsvpUrl ? `RSVP: ${event.rsvpUrl}` : ''].filter(Boolean).join('\n\n')
}

function calendarDates(event: CwpEvent & { start: Date; end: Date }): [string, string] {
  return event.allDay
    ? [pacificDateStamp(event.start), pacificDateStamp(event.end)]
    : [utcStamp(event.start), utcStamp(event.end)]
}

const hasTimes = (event: CwpEvent): event is CwpEvent & { start: Date; end: Date } =>
  event.start !== null && event.end !== null

/** "Add to Google Calendar" link, or null if the event has no date yet. */
export function googleCalendarUrl(event: CwpEvent): string | null {
  if (!hasTimes(event)) return null
  const [start, end] = calendarDates(event)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: calendarDetails(event),
    location: event.location || DEFAULT_LOCATION,
    ctz: PACIFIC,
  })
  return `${GOOGLE_CALENDAR}?${params.toString()}`
}

/** Escapes TEXT values per RFC 5545 (backslash, semicolon, comma, newline). */
function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

const encoder = new TextEncoder()

/** Folds a line to 75 octets per RFC 5545, never splitting a character. */
function foldLine(line: string): string {
  const pieces: string[] = []
  let current = ''
  let currentOctets = 0
  for (const char of line) {
    const octets = encoder.encode(char).length
    // Continuation lines start with a space, which counts toward the limit.
    const limit = pieces.length === 0 ? MAX_LINE_OCTETS : MAX_LINE_OCTETS - 1
    if (currentOctets + octets > limit) {
      pieces.push(current)
      current = ''
      currentOctets = 0
    }
    current += char
    currentOctets += octets
  }
  pieces.push(current)
  return pieces.join('\r\n ')
}

export interface IcsOptions {
  /** Timestamp for DTSTAMP; defaults to the current time. */
  readonly now?: Date
}

/** An .ics calendar file for the event (works with Apple Calendar, Outlook and Google), or null without a date. */
export function buildIcs(event: CwpEvent, options: IcsOptions = {}): string | null {
  if (!hasTimes(event)) return null
  const [start, end] = calendarDates(event)
  const timing = event.allDay
    ? [`DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`]
    : [`DTSTART:${start}`, `DTEND:${end}`]
  const details = calendarDetails(event)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CodeWithPurpose//CWP Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@${UID_DOMAIN}`,
    `DTSTAMP:${utcStamp(options.now ?? new Date())}`,
    ...timing,
    `SUMMARY:${escapeText(event.title)}`,
    ...(details ? [`DESCRIPTION:${escapeText(details)}`] : []),
    `LOCATION:${escapeText(event.location || DEFAULT_LOCATION)}`,
    ...(event.rsvpUrl ? [`URL:${event.rsvpUrl}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

export const icsFileName = (event: CwpEvent) => `${event.id || 'cwp-event'}.ics`

/** Downloads the event as an .ics file. Returns false if the event has no date. */
export function downloadIcs(event: CwpEvent): boolean {
  const ics = buildIcs(event)
  if (!ics) return false
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = icsFileName(event)
  document.body.append(link)
  link.click()
  link.remove()
  // Revoking right away can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
  return true
}
