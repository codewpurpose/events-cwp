import { useEffect, useState } from 'react'
import { INTRO_SEEN_KEY, INTRO_TIMING, introStarted, nextPhase, phaseAtLeast, type IntroPhase } from './intro'
import { prefersReducedMotion } from './motion'

const FILM_START_TIMEOUT_MS = 4000

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false // Storage blocked: just play it.
  }
}

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // Storage blocked: the intro plays again next time, which is harmless.
  }
}

/**
 * Runs the entrance once per tab: loader, wipe, then the hero's own entrance. The loader waits
 * for the fonts too, so the headline never flies in with a fallback face. Skipped under reduced
 * motion and on later visits in the same tab.
 */
export function useIntroTimeline(): IntroPhase {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    typeof window === 'undefined' || prefersReducedMotion() || hasSeenIntro() ? 'done' : 'loading',
  )

  useEffect(() => {
    if (phase === 'done') {
      markIntroSeen()
      return undefined
    }
    let isCancelled = false
    const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))
    // The loader's clock starts when its film shows a frame, not when its code starts loading;
    // a slow download gives up waiting after a few seconds rather than hanging the page.
    const ready =
      phase === 'loading'
        ? Promise.race([Promise.all([introStarted, document.fonts?.ready]), sleep(FILM_START_TIMEOUT_MS)])
        : Promise.resolve()
    void ready.then(() => sleep(INTRO_TIMING[phase])).then(() => {
      if (!isCancelled) setPhase(nextPhase(phase))
    })
    return () => {
      isCancelled = true
    }
  }, [phase])

  // Hold the page still while the loader is up.
  useEffect(() => {
    if (phaseAtLeast(phase, 'ribbon')) return undefined
    const root = document.documentElement
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = ''
    }
  }, [phase])

  return phase
}
