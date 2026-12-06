import { describe, expect, test } from 'vitest'
import { countdownTo, isLive, nextEvent, splitEvents } from '../schedule'
import { makeEvent } from './fixtures'

const now = new Date('2026-12-12T03:30:00.000Z')

const pastA = makeEvent({ id: 'past-a', start: '2026-11-01T18:00:00.000Z', end: '2026-11-01T19:00:00.000Z' })
const pastB = makeEvent({ id: 'past-b', start: '2026-11-20T18:00:00.000Z', end: '2026-11-20T19:00:00.000Z' })
const live = makeEvent({ id: 'live', start: '2026-12-12T02:00:00.000Z', end: '2026-12-14T04:00:00.000Z' })
const soon = makeEvent({ id: 'soon', start: '2026-12-12T19:00:00.000Z', end: '2026-12-12T20:00:00.000Z' })
const later = makeEvent({ id: 'later', start: '2026-12-15T02:00:00.000Z', end: '2026-12-15T03:00:00.000Z' })
const undated = makeEvent({ id: 'undated' })

describe('splitEvents', () => {
  test('sorts upcoming soonest first with undated events last, and past events newest first', () => {
    const { upcoming, past } = splitEvents([later, pastA, undated, soon, pastB, live], now)
    expect(upcoming.map((e) => e.id)).toEqual(['live', 'soon', 'later', 'undated'])
    expect(past.map((e) => e.id)).toEqual(['past-b', 'past-a'])
  })

  test('does not change the input array', () => {
    const input = [later, soon]
    splitEvents(input, now)
    expect(input.map((e) => e.id)).toEqual(['later', 'soon'])
  })
})

describe('isLive', () => {
  test('is true between start and end', () => {
    expect(isLive(live, now)).toBe(true)
    expect(isLive(soon, now)).toBe(false)
    expect(isLive(pastA, now)).toBe(false)
    expect(isLive(undated, now)).toBe(false)
  })
})

describe('nextEvent', () => {
  test('returns the live or soonest dated upcoming event', () => {
    expect(nextEvent([later, soon, live, pastA], now)?.id).toBe('live')
    expect(nextEvent([later, soon], now)?.id).toBe('soon')
  })

  test('returns null when nothing dated is coming up', () => {
    expect(nextEvent([pastA, undated], now)).toBeNull()
  })
})

describe('countdownTo', () => {
  test('breaks the remaining time into days, hours, minutes and seconds', () => {
    const target = new Date('2026-12-12T02:00:00.000Z')
    const from = new Date('2026-12-02T12:30:15.000Z')
    expect(countdownTo(target, from)).toEqual({ days: 9, hours: 13, minutes: 29, seconds: 45, done: false })
  })

  test('stops at zero once the target has passed', () => {
    expect(countdownTo(new Date('2026-12-01T00:00:00.000Z'), now)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      done: true,
    })
  })
})
