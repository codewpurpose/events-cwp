import { createContext, useContext } from 'react'

/**
 * The first-visit entrance, in order:
 * - loading: the 3D film plays (blocks fly in and form the CWP mark), with a 0-100 counter.
 * - wipe: the loader slides off to the left on a slant.
 * - ribbon: the home headline flies in as one long line.
 * - settle: the headline folds into its stacked lines; tiles and the rest fly in.
 * - done: everything is in place.
 * Visits after the first in a tab, and reduced motion, start at done.
 */
export type IntroPhase = 'loading' | 'wipe' | 'ribbon' | 'settle' | 'done'

const ORDER: readonly IntroPhase[] = ['loading', 'wipe', 'ribbon', 'settle', 'done']

/** How long each phase lasts before the next starts, in ms. */
export const INTRO_TIMING: Readonly<Record<Exclude<IntroPhase, 'done'>, number>> = {
  loading: 3000,
  wipe: 450,
  ribbon: 1250,
  settle: 1400,
}

export const INTRO_SEEN_KEY = 'cwp-intro-seen'

/** True once `phase` has reached `target` (or gone past it). */
export function phaseAtLeast(phase: IntroPhase, target: IntroPhase): boolean {
  return ORDER.indexOf(phase) >= ORDER.indexOf(target)
}

export function nextPhase(phase: IntroPhase): IntroPhase {
  return ORDER[Math.min(ORDER.indexOf(phase) + 1, ORDER.length - 1)] ?? 'done'
}

export const IntroContext = createContext<IntroPhase>('done')

export function useIntroPhase(): IntroPhase {
  return useContext(IntroContext)
}

let markStarted: () => void = () => undefined
/** Resolves when the loader's film shows its first frame (or its fallback is up). */
export const introStarted = new Promise<void>((resolve) => {
  markStarted = resolve
})
export function signalIntroStarted(): void {
  markStarted()
}
