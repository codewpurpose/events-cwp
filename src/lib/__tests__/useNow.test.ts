import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useNow } from '../useNow'

afterEach(() => {
  vi.useRealTimers()
})

test('ticks forward on the given interval', () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-02T12:00:00.000Z'))
  const { result } = renderHook(() => useNow(1000))
  expect(result.current.toISOString()).toBe('2026-12-02T12:00:00.000Z')

  act(() => {
    vi.advanceTimersByTime(3000)
  })

  expect(result.current.toISOString()).toBe('2026-12-02T12:00:03.000Z')
})
