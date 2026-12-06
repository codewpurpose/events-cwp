import { useEffect, useState } from 'react'

/** The current time, refreshed every `intervalMs` (for countdowns and "happening now" badges). */
export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return now
}
