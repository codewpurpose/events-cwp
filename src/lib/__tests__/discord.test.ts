import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { discordInviteUrl, parseInviteCounts, useDiscordStats } from '../discord'

describe('discordInviteUrl', () => {
  test('builds the public invite link', () => {
    expect(discordInviteUrl('afeacFvkwd')).toBe('https://discord.gg/afeacFvkwd')
  })
})

describe('parseInviteCounts', () => {
  test('reads member and online counts from the invite response', () => {
    expect(parseInviteCounts({ approximate_member_count: 88, approximate_presence_count: 21 })).toEqual({
      members: 88,
      online: 21,
    })
  })

  test.each([null, 'nope', {}, { approximate_member_count: 'lots' }, { approximate_member_count: -1 }])(
    'returns null for %j',
    (input) => {
      expect(parseInviteCounts(input)).toBeNull()
    },
  )

  test('treats a missing online count as unknown', () => {
    expect(parseInviteCounts({ approximate_member_count: 88 })).toEqual({ members: 88, online: null })
  })
})

describe('useDiscordStats', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('loads live counts for the invite', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ approximate_member_count: 90, approximate_presence_count: 12 }),
    }))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useDiscordStats('afeacFvkwd'))

    await waitFor(() => expect(result.current).toEqual({ members: 90, online: 12 }))
    expect(fetchMock).toHaveBeenCalledWith(
      'https://discord.com/api/v10/invites/afeacFvkwd?with_counts=true',
      expect.anything(),
    )
  })

  test('stays null when Discord cannot be reached', async () => {
    const fetchMock = vi.fn(async () => Promise.reject(new TypeError('offline')))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useDiscordStats('afeacFvkwd'))

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(result.current).toBeNull()
  })

  test('does not call Discord for an invalid invite code', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    renderHook(() => useDiscordStats('bad code/../x'))
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
