import { expect, test } from 'vitest'
import { countdownText } from '../countdownText'

const HOUR = 3_600_000
const start = new Date('2026-12-12T02:00:00Z')
const end = new Date(start.getTime() + 50 * HOUR)
const before = (ms: number) => new Date(start.getTime() - ms)

test('counts whole days while a day or more is left', () => {
  expect(countdownText(start, end, before(8 * 24 * HOUR + 5 * HOUR))).toEqual({ short: '8d', spoken: 'starts in 8 days' })
  expect(countdownText(start, end, before(24 * HOUR))).toEqual({ short: '1d', spoken: 'starts in 1 day' })
})

test('switches to hours, then minutes, on the last day', () => {
  expect(countdownText(start, end, before(5 * HOUR + 59 * 60_000))).toEqual({ short: '5h', spoken: 'starts in 5 hours' })
  expect(countdownText(start, end, before(12 * 60_000))).toEqual({ short: '12m', spoken: 'starts in 12 minutes' })
})

test('never shows 0m in the final minute', () => {
  expect(countdownText(start, end, before(20_000))?.short).toBe('1m')
})

test('says Live while the event runs', () => {
  expect(countdownText(start, end, new Date(start.getTime() + HOUR))).toEqual({ short: 'Live', spoken: 'happening now' })
})

test('returns null once it is over or when dates are missing', () => {
  expect(countdownText(start, end, end)).toBeNull()
  expect(countdownText(null, end, before(HOUR))).toBeNull()
  expect(countdownText(start, null, before(HOUR))).toBeNull()
})
