import { useEffect, useState } from 'react'

export interface DiscordStats {
  readonly members: number
  /** Null when Discord doesn't report an online count. */
  readonly online: number | null
}

const INVITE_CODE = /^[A-Za-z0-9-]{2,32}$/

export const discordInviteUrl = (code: string) => `https://discord.gg/${code}`

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

/** Reads the counts from Discord's public invite endpoint; null if they're missing or malformed. */
export function parseInviteCounts(data: unknown): DiscordStats | null {
  if (typeof data !== 'object' || data === null) return null
  const record = data as Record<string, unknown>
  if (!isCount(record.approximate_member_count)) return null
  const online = record.approximate_presence_count
  return { members: record.approximate_member_count, online: isCount(online) ? online : null }
}

/**
 * Live member and online counts for a Discord invite, from Discord's public, CORS-enabled
 * invite endpoint. Stays null while loading or if Discord can't be reached, so the UI
 * should show the join button without a number rather than a made-up one.
 */
export function useDiscordStats(inviteCode: string): DiscordStats | null {
  const [stats, setStats] = useState<DiscordStats | null>(null)

  useEffect(() => {
    if (!INVITE_CODE.test(inviteCode)) return undefined
    const controller = new AbortController()
    fetch(`https://discord.com/api/v10/invites/${inviteCode}?with_counts=true`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        const counts = parseInviteCounts(data)
        if (counts) setStats(counts)
      })
      .catch(() => {
        // Offline, rate-limited or blocked: the counter is decoration, so keep it hidden.
      })
    return () => controller.abort()
  }, [inviteCode])

  return stats
}
