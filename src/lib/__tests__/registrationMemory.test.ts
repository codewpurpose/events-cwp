import { afterEach, describe, expect, it } from 'vitest'
import { forgetRegistration, rememberRegistration, rememberedRegistration } from '@/lib/registrationMemory'

describe('registration memory', () => {
  afterEach(() => forgetRegistration())

  it('remembers who registered on this device until told to forget', () => {
    expect(rememberedRegistration()).toBeNull()
    rememberRegistration('  Sam Rivera ')
    expect(rememberedRegistration()).toBe('Sam Rivera')
    forgetRegistration()
    expect(rememberedRegistration()).toBeNull()
  })

  it('still counts a sign-up with no name', () => {
    rememberRegistration('')
    expect(rememberedRegistration()).toBe('')
  })
})
