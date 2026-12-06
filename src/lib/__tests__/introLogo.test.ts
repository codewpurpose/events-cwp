import { describe, expect, it } from 'vitest'
import { LOGO_ROWS, logoCells } from '../introLogo'

describe('logoCells', () => {
  it('turns every # in the logo grid into one block, centred on the origin', () => {
    const cells = logoCells()
    const filled = LOGO_ROWS.join('').split('').filter((c) => c === '#').length
    expect(cells).toHaveLength(filled)
    const xs = cells.map((cell) => cell.x)
    expect(Math.min(...xs)).toBeCloseTo(-Math.max(...xs))
  })

  it('puts the top row above the bottom row and tags the heart separately', () => {
    const cells = logoCells()
    const top = Math.max(...cells.map((cell) => cell.y))
    expect(top).toBeGreaterThan(0)
    expect(cells.some((cell) => cell.part === 'heart')).toBe(true)
    expect(cells.some((cell) => cell.part === 'bracket')).toBe(true)
  })
})
