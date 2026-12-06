import { useEffect, useState } from 'react'
import sampleCsv from '@/data/events.sample.csv?raw'
import { parseEventsCsv } from './parse'
import type { CwpEvent } from './types'
import { safeUrl } from './url'

export type EventsStatus = 'loading' | 'ready' | 'error'
export type EventsSource = 'sheet' | 'sample'

export interface EventsState {
  readonly status: EventsStatus
  /** 'sample' means no sheet is configured and the bundled schedule is showing. */
  readonly source: EventsSource
  readonly events: readonly CwpEvent[]
  readonly error: string | null
}

export interface UseEventsOptions {
  /** Published Google Sheet CSV link. Defaults to NEXT_PUBLIC_EVENTS_CSV_URL; empty means use the bundled schedule. */
  readonly url?: string
  readonly timeoutMs?: number
}

const FETCH_TIMEOUT_MS = 10_000

const SAMPLE_STATE: EventsState = {
  status: 'ready',
  source: 'sample',
  events: parseEventsCsv(sampleCsv),
  error: null,
}
const LOADING_STATE: EventsState = { status: 'loading', source: 'sheet', events: [], error: null }
const errorState = (error: string): EventsState => ({ status: 'error', source: 'sheet', events: [], error })
const INVALID_URL_STATE = errorState('The events sheet link must start with https:// (check NEXT_PUBLIC_EVENTS_CSV_URL).')

function isSheetUrl(url: string): boolean {
  const safe = safeUrl(url)
  return safe !== null && (safe.startsWith('https://') || safe.startsWith('/'))
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

async function loadSheet(url: string, signal: AbortSignal): Promise<CwpEvent[]> {
  const response = await fetch(url, { signal, cache: 'no-store' })
  if (!response.ok) throw new Error(`The events sheet returned HTTP ${response.status}.`)
  const text = await response.text()
  // An unpublished sheet answers with a Google sign-in page instead of CSV.
  if (/^\s*<(?:!doctype html|html)/i.test(text)) {
    throw new Error('The events sheet link is not a published CSV (File → Share → Publish to web → CSV).')
  }
  return parseEventsCsv(text)
}

/**
 * Loads events from the published Google Sheet. With no sheet configured it returns the
 * bundled schedule. If the sheet can't be loaded it reports an error rather than showing
 * the bundled schedule, so visitors never see outdated events as if they were current.
 */
export function useEvents(options: UseEventsOptions = {}): EventsState {
  const url = (options.url ?? process.env.CWP_EVENTS_CSV_URL ?? '').trim()
  const timeoutMs = options.timeoutMs ?? FETCH_TIMEOUT_MS
  const [loaded, setLoaded] = useState<{ url: string; state: EventsState } | null>(null)

  useEffect(() => {
    if (!url || !isSheetUrl(url)) return undefined
    let cancelled = false
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(new Error('Loading the events sheet timed out.')), timeoutMs)

    loadSheet(url, controller.signal)
      .then((events) => ({ status: 'ready', source: 'sheet', events, error: null }) satisfies EventsState)
      .catch((error: unknown) => errorState(messageOf(controller.signal.reason ?? error)))
      .then((state) => {
        if (!cancelled) setLoaded({ url, state })
      })
      .finally(() => window.clearTimeout(timer))

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [url, timeoutMs])

  if (!url) return SAMPLE_STATE
  if (!isSheetUrl(url)) return INVALID_URL_STATE
  return loaded?.url === url ? loaded.state : LOADING_STATE
}
