import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { useEvents } from '../useEvents'

const okResponse = (body: string) => ({ ok: true, status: 200, text: async () => body })

describe('useEvents', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('uses the bundled schedule when no sheet URL is set', () => {
    const { result } = renderHook(() => useEvents({ url: '' }))
    expect(result.current.status).toBe('ready')
    expect(result.current.source).toBe('sample')
    expect(result.current.events.length).toBeGreaterThan(0)
    expect(result.current.events.some((e) => /hackathon/i.test(e.title))).toBe(true)
  })

  test('loads events from the published sheet', async () => {
    const fetchMock = vi.fn(async () => okResponse('Title,Date,Time\nDemo Day,2026-12-20,5 PM'))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useEvents({ url: 'https://docs.google.com/sheet.csv' }))
    expect(result.current.status).toBe('loading')

    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.source).toBe('sheet')
    expect(result.current.events.map((e) => e.title)).toEqual(['Demo Day'])
    expect(fetchMock).toHaveBeenCalledWith('https://docs.google.com/sheet.csv', expect.objectContaining({ cache: 'no-store' }))
  })

  test('reports an error instead of showing sample events when the sheet fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, text: async () => '' })))

    const { result } = renderHook(() => useEvents({ url: 'https://docs.google.com/sheet.csv' }))

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.events).toEqual([])
    expect(result.current.error).toMatch(/500/)
  })

  test('reports an error when the network request throws', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))

    const { result } = renderHook(() => useEvents({ url: 'https://docs.google.com/sheet.csv' }))

    await waitFor(() => expect(result.current.status).toBe('error'))
    expect(result.current.error).toMatch(/Failed to fetch/)
  })

  test('rejects a sheet URL that is not https', () => {
    const { result } = renderHook(() => useEvents({ url: 'javascript:alert(1)' }))
    expect(result.current.status).toBe('error')
  })
})
