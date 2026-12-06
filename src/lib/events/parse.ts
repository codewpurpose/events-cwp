import { parseCsv } from './csv'
import { parseDateParts, resolveEventTimes } from './dates'
import type { CwpEvent } from './types'
import { normalizeImageUrl, safeUrl } from './url'

type Field =
  | 'title'
  | 'date'
  | 'time'
  | 'image'
  | 'description'
  | 'category'
  | 'rsvp'
  | 'endDate'
  | 'endTime'
  | 'location'

type ColumnMap = Readonly<Partial<Record<Field, number>>>
type EventFields = Omit<CwpEvent, 'id'>

/** Header names we recognise, after lowercasing and dropping punctuation. */
const HEADER_ALIASES: Readonly<Record<Field, readonly string[]>> = {
  title: ['title', 'event', 'event title', 'event name', 'name'],
  date: ['date', 'start date', 'event date', 'day'],
  time: ['time', 'start time', 'event time', 'times'],
  image: ['image url', 'image', 'image link', 'cover', 'cover image', 'photo', 'banner'],
  description: ['description', 'details', 'about', 'info', 'summary'],
  category: ['category', 'type', 'tag', 'kind'],
  rsvp: ['rsvp link', 'rsvp', 'rsvp url', 'link', 'url', 'signup', 'sign up', 'signup link', 'register', 'registration link'],
  endDate: ['end date', 'ends', 'end day'],
  endTime: ['end time'],
  location: ['location', 'where', 'place', 'venue'],
}
const FIELDS = Object.keys(HEADER_ALIASES) as Field[]

/** Column order of the original embed widget (rabbi-debug/cwp-events), used when there's no header row. */
const ORIGINAL_ORDER: ColumnMap = { title: 0, date: 1, time: 2, image: 3, description: 4, category: 5, rsvp: 6 }
const HEADER_SCAN_ROWS = 5
const DEFAULT_CATEGORY = 'Event'

const normalizeHeader = (cell: string) => cell.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

function headerColumns(row: readonly string[]): ColumnMap | null {
  const columns = row.reduce<Partial<Record<Field, number>>>((map, cell, index) => {
    const name = normalizeHeader(cell)
    const field = FIELDS.find((f) => map[f] === undefined && HEADER_ALIASES[f].includes(name))
    return field ? { ...map, [field]: index } : map
  }, {})
  return columns.title !== undefined && Object.keys(columns).length >= 2 ? columns : null
}

/** Finds the header row (a title row above it is fine); falls back to the original column order. */
function locateColumns(rows: readonly (readonly string[])[]): { columns: ColumnMap; firstDataRow: number } {
  const limit = Math.min(rows.length, HEADER_SCAN_ROWS)
  for (let index = 0; index < limit; index++) {
    const columns = headerColumns(rows[index])
    if (columns) return { columns, firstDataRow: index + 1 }
  }
  return { columns: ORIGINAL_ORDER, firstDataRow: 0 }
}

const cell = (row: readonly string[], index: number | undefined) =>
  index === undefined ? '' : (row[index] ?? '').trim()

function rowToEvent(row: readonly string[], columns: ColumnMap): EventFields | null {
  const title = cell(row, columns.title)
  if (!title) return null
  const dateLabel = cell(row, columns.date)
  const timeLabel = cell(row, columns.time)
  const times = resolveEventTimes({
    date: dateLabel,
    time: timeLabel,
    endDate: cell(row, columns.endDate),
    endTime: cell(row, columns.endTime),
  })
  return {
    title,
    description: cell(row, columns.description),
    category: cell(row, columns.category) || DEFAULT_CATEGORY,
    imageUrl: normalizeImageUrl(cell(row, columns.image)),
    rsvpUrl: safeUrl(cell(row, columns.rsvp)),
    location: cell(row, columns.location),
    dateLabel,
    timeLabel,
    ...times,
  }
}

/** Lowercase, accent-free, hyphen-separated text for ids and file names. */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const pad = (value: number) => String(value).padStart(2, '0')

function baseId(event: EventFields): string {
  const slug = slugify(event.title) || 'event'
  const date = parseDateParts(event.dateLabel)
  return date ? `${slug}-${date.year}-${pad(date.month)}-${pad(date.day)}` : slug
}

function withUniqueIds(events: readonly EventFields[]): CwpEvent[] {
  const used = new Set<string>()
  return events.map((event) => {
    const base = baseId(event)
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    return { id, ...event }
  })
}

/** Turns sheet rows into events. Skips blank rows and rows without a title. */
export function rowsToEvents(rows: readonly (readonly string[])[]): CwpEvent[] {
  const { columns, firstDataRow } = locateColumns(rows)
  const events = rows
    .slice(firstDataRow)
    .map((row) => rowToEvent(row, columns))
    .filter((event): event is EventFields => event !== null)
  return withUniqueIds(events)
}

/** Parses the published Google Sheet CSV into events. */
export function parseEventsCsv(text: string): CwpEvent[] {
  return rowsToEvents(parseCsv(text))
}
