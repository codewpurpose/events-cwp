import { useEffect, useState } from 'react'
import { useStaticBuildTime } from './staticRender'

/** The current time, refreshed every `intervalMs` (for countdowns and "happening now" badges). The still version stays at build time. */
export function useNow(intervalMs = 1000): Date {
  const builtAt = useStaticBuildTime()
  const [now, setNow] = useState(() => (builtAt === null ? new Date() : new Date(builtAt)))

  useEffect(() => {
    if (builtAt !== null) return undefined
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [builtAt, intervalMs])

  return now
}
