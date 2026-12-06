import type { CwpEvent } from '../types'

type EventOverrides = Partial<Omit<CwpEvent, 'start' | 'end'>> & {
  start?: string | null
  end?: string | null
}

/** Builds a complete event for tests; start/end are ISO strings for readability. */
export function makeEvent(overrides: EventOverrides = {}): CwpEvent {
  const { start = null, end = null, ...rest } = overrides
  return {
    id: 'event',
    title: 'Event',
    description: '',
    category: 'Event',
    imageUrl: null,
    rsvpUrl: null,
    location: '',
    dateLabel: '',
    timeLabel: '',
    allDay: false,
    endKnown: false,
    ...rest,
    start: start === null ? null : new Date(start),
    end: end === null ? null : new Date(end),
  }
}
