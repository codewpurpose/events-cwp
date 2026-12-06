/** Shared motion settings and checks, so every effect agrees on easing and on when to stay still. */

/** Expo-out: fast start, long soft landing. Used for reveals, page changes and hovers. */
export const EASE_OUT: [number, number, number, number] = [0.19, 1, 0.22, 1]

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

/** A mouse or trackpad: the custom cursor and magnet effects only make sense there. */
export function hasFinePointer(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
    : false
}
