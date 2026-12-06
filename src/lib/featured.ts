import { splitEvents, type CwpEvent } from '@/lib/events'

/** The event the site features: the next (or live) hackathon, else whatever is next. */
export function pickFeatured(events: readonly CwpEvent[], now: Date): CwpEvent | null {
  const { upcoming } = splitEvents(events, now)
  return upcoming.find((event) => event.category.toLowerCase() === 'hackathon') ?? upcoming[0] ?? null
}
