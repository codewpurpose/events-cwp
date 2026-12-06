import { describe, expect, it } from 'vitest'
import { RIPPLE_LIFETIME, RIPPLE_SPEED, cellBit, fieldValue, inRipple, liveRipples } from '@/lib/binaryField'

describe('fieldValue', () => {
  it('stays within [-1, 1]', () => {
    for (let col = 0; col < 40; col += 3) {
      for (let row = 0; row < 30; row += 3) {
        const value = fieldValue(col, row, col * 0.37)
        expect(value).toBeGreaterThanOrEqual(-1)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })

  it('is deterministic for the same cell and time', () => {
    expect(fieldValue(5, 7, 1.5)).toBe(fieldValue(5, 7, 1.5))
  })
})

describe('ripples', () => {
  const ripple = { col: 10, row: 10, t0: 1 }

  it('passes over a cell when the ring reaches it', () => {
    const distance = 13
    const t = ripple.t0 + distance / RIPPLE_SPEED
    expect(inRipple(10 + distance, 10, t, ripple)).toBe(true)
    expect(inRipple(10, 10, t, ripple)).toBe(false)
  })

  it('flips the cell it passes over', () => {
    const t = ripple.t0 + 13 / RIPPLE_SPEED
    expect(cellBit(23, 10, t, [ripple])).toBe(1 - cellBit(23, 10, t, []))
  })

  it('does nothing before it starts or after it fades', () => {
    expect(inRipple(10, 10, 0.5, ripple)).toBe(false)
    expect(inRipple(10, 10, ripple.t0 + RIPPLE_LIFETIME + 0.1, ripple)).toBe(false)
    expect(liveRipples([ripple], ripple.t0 + RIPPLE_LIFETIME + 0.1)).toEqual([])
  })
})
