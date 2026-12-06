import { countdownTo } from '@/lib/events'

/** A countdown short enough for a header chip ("8d"), plus the same thing as words for screen readers. */
export interface CountdownText {
  readonly short: string
  readonly spoken: string
}

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`

/**
 * "8d" / "5h" / "12m" before the event, "Live" while it runs, null once it is over or the dates are unknown.
 * Rounds down to the largest whole unit, so it never promises more time than is left.
 */
export function countdownText(start: Date | null, end: Date | null, now: Date): CountdownText | null {
  if (!start || !end || now >= end) return null
  if (now >= start) return { short: 'Live', spoken: 'happening now' }

  const left = countdownTo(start, now)
  if (left.days >= 1) return { short: `${left.days}d`, spoken: `starts in ${plural(left.days, 'day')}` }
  if (left.hours >= 1) return { short: `${left.hours}h`, spoken: `starts in ${plural(left.hours, 'hour')}` }
  const minutes = Math.max(1, left.minutes)
  return { short: `${minutes}m`, spoken: `starts in ${plural(minutes, 'minute')}` }
}
