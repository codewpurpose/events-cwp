import { describe, expect, test } from 'vitest'
import { PACIFIC, parseDateParts, parseTimeRange, resolveEventTimes, zonedTimeToUtc } from '../dates'

describe('parseDateParts', () => {
  test.each([
    '2026-12-11',
    '2026/12/11',
    '12/11/2026',
    '12/11/26',
    'Dec 11, 2026',
    'December 11 2026',
    'Fri, Dec 11, 2026',
    'Friday, December 11, 2026',
    '11 Dec 2026',
    '  2026-12-11  ',
  ])('reads %j as Dec 11, 2026', (text) => {
    expect(parseDateParts(text)).toEqual({ year: 2026, month: 12, day: 11 })
  })

  test('reads single-digit US dates', () => {
    expect(parseDateParts('1/5/2027')).toEqual({ year: 2027, month: 1, day: 5 })
  })

  test.each(['', 'TBA', 'soon', '13/45/2026', '2026-02-30', '2/29/2026', 'Dec 32, 2026'])(
    'returns null for %j',
    (text) => {
      expect(parseDateParts(text)).toBeNull()
    },
  )
})

type Pair = [number, number] | null
const toTime = (pair: Pair) => (pair ? { hour: pair[0], minute: pair[1] } : null)

describe('parseTimeRange', () => {
  test.each<[string, Pair, Pair]>([
    ['6:00 PM', [18, 0], null],
    ['6 PM', [18, 0], null],
    ['6pm PT', [18, 0], null],
    ['6:00 p.m.', [18, 0], null],
    ['18:30', [18, 30], null],
    ['12:00 AM', [0, 0], null],
    ['12 PM', [12, 0], null],
    ['noon', [12, 0], null],
    ['6 PM PT / 9 PM ET', [18, 0], null],
    ['6–8 PM', [18, 0], [20, 0]],
    ['6 PM - 8 PM PT', [18, 0], [20, 0]],
    ['11 AM to 12:30 PM', [11, 0], [12, 30]],
    ['11–1 PM', [11, 0], [13, 0]],
    ['10:30 AM — 1 PM PST', [10, 30], [13, 0]],
    ['17:00-18:15', [17, 0], [18, 15]],
  ])('reads %j', (text, start, end) => {
    expect(parseTimeRange(text)).toEqual({ start: toTime(start), end: toTime(end) })
  })

  test.each(['', 'TBA', 'All day', 'evening', '6', '25:00', '13 PM', '6:75 PM'])('returns null for %j', (text) => {
    expect(parseTimeRange(text)).toBeNull()
  })
})

describe('zonedTimeToUtc', () => {
  test('converts Pacific standard time (UTC-8)', () => {
    const date = zonedTimeToUtc({ year: 2026, month: 12, day: 11, hour: 18, minute: 0 }, PACIFIC)
    expect(date.toISOString()).toBe('2026-12-12T02:00:00.000Z')
  })

  test('converts Pacific daylight time (UTC-7)', () => {
    const date = zonedTimeToUtc({ year: 2026, month: 7, day: 4, hour: 9, minute: 30 }, PACIFIC)
    expect(date.toISOString()).toBe('2026-07-04T16:30:00.000Z')
  })

  test('converts other time zones', () => {
    const date = zonedTimeToUtc({ year: 2026, month: 12, day: 11, hour: 18, minute: 0 }, 'America/New_York')
    expect(date.toISOString()).toBe('2026-12-11T23:00:00.000Z')
  })
})

describe('resolveEventTimes', () => {
  test('converts a Pacific start time and defaults to a one-hour event', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '6:00 PM PT' })
    expect(t.allDay).toBe(false)
    expect(t.endKnown).toBe(false)
    expect(t.start?.toISOString()).toBe('2026-12-12T02:00:00.000Z')
    expect(t.end?.toISOString()).toBe('2026-12-12T03:00:00.000Z')
  })

  test('uses the end of a time range', () => {
    const t = resolveEventTimes({ date: '2026-12-12', time: '11 AM - 12:30 PM' })
    expect(t.start?.toISOString()).toBe('2026-12-12T19:00:00.000Z')
    expect(t.end?.toISOString()).toBe('2026-12-12T20:30:00.000Z')
    expect(t.endKnown).toBe(true)
  })

  test('rolls an end time past midnight into the next day', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '10 PM - 1 AM' })
    expect(t.end?.toISOString()).toBe('2026-12-12T09:00:00.000Z')
  })

  test('uses an explicit end date and end time', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '6:00 PM', endDate: '2026-12-13', endTime: '8:00 PM' })
    expect(t.end?.toISOString()).toBe('2026-12-14T04:00:00.000Z')
    expect(t.endKnown).toBe(true)
  })

  test('an end date without an end time runs to the end of that day', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '6 PM', endDate: '2026-12-13' })
    expect(t.end?.toISOString()).toBe('2026-12-14T08:00:00.000Z')
  })

  test('treats a missing or TBA time as all day', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: 'TBA' })
    expect(t.allDay).toBe(true)
    expect(t.start?.toISOString()).toBe('2026-12-11T08:00:00.000Z')
    expect(t.end?.toISOString()).toBe('2026-12-12T08:00:00.000Z')
  })

  test('a multi-day all-day event ends after its end date', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '', endDate: '2026-12-13' })
    expect(t.end?.toISOString()).toBe('2026-12-14T08:00:00.000Z')
    expect(t.endKnown).toBe(true)
  })

  test('ignores an end that is not after the start', () => {
    const t = resolveEventTimes({ date: '2026-12-11', time: '6 PM', endDate: '2026-12-10', endTime: '1 PM' })
    expect(t.end?.toISOString()).toBe('2026-12-12T03:00:00.000Z')
    expect(t.endKnown).toBe(false)
  })

  test('returns nulls when the date cannot be read', () => {
    expect(resolveEventTimes({ date: 'soon', time: '6 PM' })).toEqual({
      start: null,
      end: null,
      allDay: false,
      endKnown: false,
    })
  })
})
