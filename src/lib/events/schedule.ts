import type { CwpEvent } from './types'

export interface EventGroups {
  /** Live and future events, soonest first, then events without a date. */
  readonly upcoming: readonly CwpEvent[]
  /** Finished events, most recent first. */
  readonly past: readonly CwpEvent[]
}

export interface Countdown {
  readonly days: number
  readonly hours: number
  readonly minutes: number
  readonly seconds: number
  readonly done: boolean
}

const startMs = (event: CwpEvent) => event.start?.getTime() ?? 0
const endMs = (event: CwpEvent) => (event.end ?? event.start)?.getTime() ?? Number.POSITIVE_INFINITY

export function isLive(event: CwpEvent, now: Date): boolean {
  return event.start !== null && event.end !== null && event.start <= now && now < event.end
}

export function splitEvents(events: readonly CwpEvent[], now: Date): EventGroups {
  const nowMs = now.getTime()
  const dated = events.filter((event) => event.start !== null)
  const undated = events.filter((event) => event.start === null)
  const upcoming = dated.filter((event) => endMs(event) > nowMs).toSorted((a, b) => startMs(a) - startMs(b))
  const past = dated.filter((event) => endMs(event) <= nowMs).toSorted((a, b) => startMs(b) - startMs(a))
  return { upcoming: [...upcoming, ...undated], past }
}

/** The event happening now, or else the next one with a date. */
export function nextEvent(events: readonly CwpEvent[], now: Date): CwpEvent | null {
  return splitEvents(events, now).upcoming.find((event) => event.start !== null) ?? null
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function countdownTo(target: Date, now: Date): Countdown {
  const remaining = Math.max(0, target.getTime() - now.getTime())
  return {
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
    done: remaining === 0,
  }
}
