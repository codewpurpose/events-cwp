/*
 * The 0/1 field behind the home hero. Pure math lives here so it can be tested without a canvas:
 * a few overlapping sine waves make slow-drifting blobs, thresholded into two values per cell.
 * A click starts a ripple that flips cells in a ring as it spreads.
 */

export interface Ripple {
  /** Cell coordinates of the click. */
  readonly col: number
  readonly row: number
  /** Seconds since the field started, when the click happened. */
  readonly t0: number
}

/** Cells per second the ripple ring travels. */
export const RIPPLE_SPEED = 26
/** Width of the ring, in cells. */
export const RIPPLE_WIDTH = 2.2
/** How long a ripple lives, in seconds. */
export const RIPPLE_LIFETIME = 2.4

/** Smooth field value in roughly [-1, 1] for a cell at time t (seconds). */
export function fieldValue(col: number, row: number, t: number): number {
  const a = Math.sin(col * 0.21 + t * 0.55)
  const b = Math.sin(row * 0.27 - t * 0.4)
  const c = Math.sin((col + row) * 0.13 + t * 0.3)
  const d = Math.sin(Math.hypot(col - 18, row - 9) * 0.32 - t * 0.7)
  return (a + b + c + d) / 4
}

/** True when a ripple's ring is passing over the cell right now. */
export function inRipple(col: number, row: number, t: number, ripple: Ripple): boolean {
  const age = t - ripple.t0
  if (age < 0 || age > RIPPLE_LIFETIME) return false
  const distance = Math.hypot(col - ripple.col, row - ripple.row)
  return Math.abs(distance - age * RIPPLE_SPEED) < RIPPLE_WIDTH
}

/** The cell's value: 1 or 0, flipped while a ripple passes over it. */
export function cellBit(col: number, row: number, t: number, ripples: readonly Ripple[], threshold = 0.2): 0 | 1 {
  const base = fieldValue(col, row, t) > threshold
  const flips = ripples.reduce((count, ripple) => count + (inRipple(col, row, t, ripple) ? 1 : 0), 0)
  return (flips % 2 === 1 ? !base : base) ? 1 : 0
}

/** Ripples that are still visible. */
export function liveRipples(ripples: readonly Ripple[], t: number): Ripple[] {
  return ripples.filter((ripple) => t - ripple.t0 <= RIPPLE_LIFETIME)
}
