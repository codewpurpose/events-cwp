import { describe, expect, test } from 'vitest'
import { dateBadge, formatEventDate, formatEventTime, formatLocalTime } from '../format'
import { makeEvent } from './fixtures'

// Fri Dec 11, 2026, 6:00 PM Pacific
const timed = makeEvent({ start: '2026-12-12T02:00:00.000Z', end: '2026-12-12T03:00:00.000Z' })
const ranged = makeEvent({ start: '2026-12-12T19:00:00.000Z', end: '2026-12-12T20:30:00.000Z', endKnown: true })
const multiDay = makeEvent({ start: '2026-12-12T02:00:00.000Z', end: '2026-12-14T04:00:00.000Z', endKnown: true })
const allDay = makeEvent({ start: '2026-12-11T08:00:00.000Z', end: '2026-12-12T08:00:00.000Z', allDay: true })
const allWeekend = makeEvent({
  start: '2026-12-11T08:00:00.000Z',
  end: '2026-12-14T08:00:00.000Z',
  allDay: true,
  endKnown: true,
})
const undated = makeEvent({ dateLabel: 'sometime in January', timeLabel: 'evening' })

describe('formatEventDate', () => {
  test('shows the Pacific weekday and date', () => {
    expect(formatEventDate(timed)).toBe('Fri, Dec 11')
  })

  test('shows a date range for multi-day events', () => {
    expect(formatEventDate(multiDay)).toBe('Fri, Dec 11 – Sun, Dec 13')
    expect(formatEventDate(allWeekend)).toBe('Fri, Dec 11 – Sun, Dec 13')
  })

  test('shows a single day for a one-day all-day event', () => {
    expect(formatEventDate(allDay)).toBe('Fri, Dec 11')
  })

  test('falls back to the sheet text, then to TBA', () => {
    expect(formatEventDate(undated)).toBe('sometime in January')
    expect(formatEventDate(makeEvent())).toBe('Date TBA')
  })
})

describe('formatEventTime', () => {
  test('shows the Pacific start time', () => {
    expect(formatEventTime(timed)).toBe('6:00 PM PT')
  })

  test('shows a same-day range when the end is known', () => {
    expect(formatEventTime(ranged)).toBe('11:00 AM – 12:30 PM PT')
  })

  test('shows start to end for multi-day events', () => {
    expect(formatEventTime(multiDay)).toBe('Fri 6:00 PM – Sun 8:00 PM PT')
  })

  test('says all day for all-day events', () => {
    expect(formatEventTime(allDay)).toBe('All day')
  })

  test('falls back to the sheet text, then to TBA', () => {
    expect(formatEventTime(undated)).toBe('evening')
    expect(formatEventTime(makeEvent())).toBe('Time TBA')
  })
})

describe('dateBadge', () => {
  test('splits the Pacific date into badge parts', () => {
    expect(dateBadge(timed)).toEqual({ month: 'Dec', day: '11', weekday: 'Fri' })
  })

  test('returns null without a date', () => {
    expect(dateBadge(undated)).toBeNull()
  })
})

describe('formatLocalTime', () => {
  test('converts the start time to another time zone', () => {
    expect(formatLocalTime(timed, 'America/New_York')).toBe('9:00 PM EST')
  })

  test('adds the weekday when the local day is different', () => {
    expect(formatLocalTime(timed, 'Asia/Kolkata')).toBe('Sat 7:30 AM GMT+5:30')
  })

  test('returns null when the visitor is already on Pacific time', () => {
    expect(formatLocalTime(timed, 'America/Los_Angeles')).toBeNull()
    // Not Vancouver: newer time-zone data keeps British Columbia on daylight time year-round
    // from late 2026, so in December it is an hour off Los Angeles and rightly gets a local time.
    expect(formatLocalTime(timed, 'America/Tijuana')).toBeNull()
  })

  test('returns null for all-day events, undated events and unknown zones', () => {
    expect(formatLocalTime(allDay, 'America/New_York')).toBeNull()
    expect(formatLocalTime(undated, 'America/New_York')).toBeNull()
    expect(formatLocalTime(timed, 'Not/AZone')).toBeNull()
  })
})
