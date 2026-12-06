/** Every time in the events sheet is Pacific time, like the hackathon kit. */
export const PACIFIC = 'America/Los_Angeles'

export interface DateParts {
  readonly year: number
  readonly month: number
  readonly day: number
}

export interface TimeOfDay {
  readonly hour: number
  readonly minute: number
}

export interface TimeRange {
  readonly start: TimeOfDay
  readonly end: TimeOfDay | null
}

export type ZonedDateTime = DateParts & TimeOfDay

export interface EventTimeInput {
  readonly date: string
  readonly time: string
  readonly endDate?: string
  readonly endTime?: string
}

export interface EventTimes {
  readonly start: Date | null
  readonly end: Date | null
  readonly allDay: boolean
  readonly endKnown: boolean
}

export const DEFAULT_DURATION_MS = 60 * 60 * 1000
const MIDNIGHT: TimeOfDay = { hour: 0, minute: 0 }
const NO_TIMES: EventTimes = { start: null, end: null, allDay: false, endKnown: false }

/* ---------------------------------------------------------------- dates */

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]
const ISO_DATE = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/
const US_DATE = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/
const NAMED_MONTH_FIRST = /^(?:[a-z]+,?\s+)?([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i
const NAMED_DAY_FIRST = /^(?:[a-z]+,?\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9})\.?,?\s+(\d{4})$/i

function monthFromName(name: string): number | null {
  const lower = name.toLowerCase()
  const index = MONTH_NAMES.findIndex((month) => lower.length >= 3 && month.startsWith(lower))
  return index === -1 ? null : index + 1
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function validDate(year: number, month: number | null, day: number): DateParts | null {
  if (month === null || month < 1 || month > 12) return null
  if (year < 1970 || year > 2200) return null
  if (day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

/** Reads the date formats people type into a sheet: ISO, US numeric and month names. */
export function parseDateParts(text: string): DateParts | null {
  const value = text.trim().replace(/\s+/g, ' ')
  if (!value) return null

  const iso = ISO_DATE.exec(value)
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]))

  const us = US_DATE.exec(value)
  if (us) {
    const year = Number(us[3])
    return validDate(us[3].length === 2 ? 2000 + year : year, Number(us[1]), Number(us[2]))
  }

  const monthFirst = NAMED_MONTH_FIRST.exec(value)
  if (monthFirst) return validDate(Number(monthFirst[3]), monthFromName(monthFirst[1]), Number(monthFirst[2]))

  const dayFirst = NAMED_DAY_FIRST.exec(value)
  if (dayFirst) return validDate(Number(dayFirst[3]), monthFromName(dayFirst[2]), Number(dayFirst[1]))

  return null
}

export function addDays(date: DateParts, days: number): DateParts {
  const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + days))
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() }
}

function compareDates(a: DateParts, b: DateParts): number {
  return a.year - b.year || a.month - b.month || a.day - b.day
}

/* ---------------------------------------------------------------- times */

type Meridiem = 'am' | 'pm'

interface RawTime {
  readonly hour: number
  readonly minute: number
  readonly meridiem: Meridiem | null
  readonly hasColon: boolean
}

const TIME_TOKEN = String.raw`(\d{1,2})(?::(\d{2}))?\s*(am|pm)?`
const RANGE_SEPARATOR = String.raw`\s*(?:-|–|—|to|until|till)\s*`
const TIME_RANGE = new RegExp(String.raw`^(?:at\s+|@\s*)?${TIME_TOKEN}(?:${RANGE_SEPARATOR}${TIME_TOKEN})?(?![\d:])`)

function normalizeTimeText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/(?<![a-z])([ap])\.\s?m\.?/g, '$1m')
    .replace(/\bnoon\b/g, '12:00 pm')
    .replace(/\bmidnight\b/g, '12:00 am')
}

function rawTime(hour: string, minute: string | undefined, meridiem: string | undefined): RawTime {
  return {
    hour: Number(hour),
    minute: minute === undefined ? 0 : Number(minute),
    meridiem: meridiem === 'am' || meridiem === 'pm' ? meridiem : null,
    hasColon: minute !== undefined,
  }
}

function to24h(raw: RawTime, meridiem: Meridiem | null): TimeOfDay | null {
  if (raw.minute > 59) return null
  if (meridiem) {
    if (raw.hour < 1 || raw.hour > 12) return null
    return { hour: (raw.hour % 12) + (meridiem === 'pm' ? 12 : 0), minute: raw.minute }
  }
  // Without am/pm we only trust 24-hour times like 18:30.
  if (!raw.hasColon || raw.hour > 23) return null
  return { hour: raw.hour, minute: raw.minute }
}

const minutesOf = (time: TimeOfDay) => time.hour * 60 + time.minute
const flip = (meridiem: Meridiem): Meridiem => (meridiem === 'am' ? 'pm' : 'am')

/** Borrows am/pm from the other end of a range ("6–8 PM", "11–1 PM", "6 PM - 8"). */
function inferTime(raw: RawTime, hint: Meridiem, fits: (time: TimeOfDay) => boolean): TimeOfDay | null {
  const same = to24h(raw, hint)
  if (same && fits(same)) return same
  return to24h(raw, flip(hint)) ?? same
}

function resolveRange(first: RawTime, second: RawTime): TimeRange | null {
  if (first.meridiem && !second.meridiem) {
    const start = to24h(first, first.meridiem)
    if (!start) return null
    return { start, end: inferTime(second, first.meridiem, (t) => minutesOf(t) > minutesOf(start)) }
  }
  if (!first.meridiem && second.meridiem) {
    const end = to24h(second, second.meridiem)
    const start = end ? inferTime(first, second.meridiem, (t) => minutesOf(t) <= minutesOf(end)) : null
    return start ? { start, end } : null
  }
  const start = to24h(first, first.meridiem)
  return start ? { start, end: to24h(second, second.meridiem) } : null
}

/** Reads a start time, or a start–end range, from the sheet's Time column. */
export function parseTimeRange(text: string): TimeRange | null {
  const match = TIME_RANGE.exec(normalizeTimeText(text))
  if (!match) return null
  const first = rawTime(match[1], match[2], match[3])
  if (match[4] === undefined) {
    const start = to24h(first, first.meridiem)
    return start ? { start, end: null } : null
  }
  return resolveRange(first, rawTime(match[4], match[5], match[6]))
}

/* ---------------------------------------------------------- time zones */

const partsFormatters = new Map<string, Intl.DateTimeFormat>()

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = partsFormatters.get(timeZone)
  if (cached) return cached
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  partsFormatters.set(timeZone, formatter)
  return formatter
}

/** Milliseconds to add to a UTC instant to get the wall-clock time in `timeZone`. Throws for unknown zones. */
export function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = partsFormatter(timeZone).formatToParts(instant)
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
  const wallAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  const wholeSeconds = instant.getTime() - (instant.getTime() % 1000)
  return wallAsUtc - wholeSeconds
}

/** Converts a wall-clock time in `timeZone` (DST-aware) to the real instant. */
export function zonedTimeToUtc(time: ZonedDateTime, timeZone: string): Date {
  const wallAsUtc = Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute)
  const guess = wallAsUtc - zoneOffsetMs(new Date(wallAsUtc), timeZone)
  return new Date(wallAsUtc - zoneOffsetMs(new Date(guess), timeZone))
}

/* ------------------------------------------------------- event timing */

function allDayTimes(date: DateParts, endDate: DateParts | null, timeZone: string): EventTimes {
  const multiDay = endDate !== null && compareDates(endDate, date) > 0
  const lastDay = multiDay && endDate ? endDate : date
  return {
    start: zonedTimeToUtc({ ...date, ...MIDNIGHT }, timeZone),
    end: zonedTimeToUtc({ ...addDays(lastDay, 1), ...MIDNIGHT }, timeZone),
    allDay: true,
    endKnown: multiDay,
  }
}

interface TimedEndInput {
  readonly date: DateParts
  readonly start: Date
  readonly rangeEnd: TimeOfDay | null
  readonly endDate: DateParts | null
  readonly endTime: TimeOfDay | null
  readonly timeZone: string
}

function timedEnd({ date, start, rangeEnd, endDate, endTime, timeZone }: TimedEndInput): Date | null {
  const at = (day: DateParts, time: TimeOfDay) => zonedTimeToUtc({ ...day, ...time }, timeZone)
  if (endDate) {
    const end = endTime ? at(endDate, endTime) : at(addDays(endDate, 1), MIDNIGHT)
    return end > start ? end : null
  }
  const sameDayEnd = endTime ?? rangeEnd
  if (!sameDayEnd) return null
  const end = at(date, sameDayEnd)
  // "10 PM - 1 AM" ends the next morning.
  return end > start ? end : at(addDays(date, 1), sameDayEnd)
}

/** Turns the sheet's date and time text into start/end instants in `timeZone` (Pacific by default). */
export function resolveEventTimes(input: EventTimeInput, timeZone: string = PACIFIC): EventTimes {
  const date = parseDateParts(input.date)
  if (!date) return NO_TIMES

  const endDate = input.endDate ? parseDateParts(input.endDate) : null
  const range = parseTimeRange(input.time)
  if (!range) return allDayTimes(date, endDate, timeZone)

  const start = zonedTimeToUtc({ ...date, ...range.start }, timeZone)
  const endTime = input.endTime ? (parseTimeRange(input.endTime)?.start ?? null) : null
  const end = timedEnd({ date, start, rangeEnd: range.end, endDate, endTime, timeZone })
  return end
    ? { start, end, allDay: false, endKnown: true }
    : { start, end: new Date(start.getTime() + DEFAULT_DURATION_MS), allDay: false, endKnown: false }
}
