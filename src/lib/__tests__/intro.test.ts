import { describe, expect, it } from 'vitest'
import { nextPhase, phaseAtLeast } from '../intro'

describe('intro phases', () => {
  it('steps through the entrance in order and stops at done', () => {
    expect(nextPhase('loading')).toBe('wipe')
    expect(nextPhase('wipe')).toBe('ribbon')
    expect(nextPhase('ribbon')).toBe('settle')
    expect(nextPhase('settle')).toBe('done')
    expect(nextPhase('done')).toBe('done')
  })

  it('treats a later phase as having reached an earlier one', () => {
    expect(phaseAtLeast('settle', 'ribbon')).toBe(true)
    expect(phaseAtLeast('ribbon', 'ribbon')).toBe(true)
    expect(phaseAtLeast('wipe', 'ribbon')).toBe(false)
    expect(phaseAtLeast('done', 'loading')).toBe(true)
  })
})
