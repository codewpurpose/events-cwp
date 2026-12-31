import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  emptyRegistration,
  needsGuardian,
  parseAge,
  registrationPayload,
  submitRegistration,
  validateRegistration,
  type RegistrationValues,
} from '@/lib/registration'

const adult: RegistrationValues = {
  ...emptyRegistration('America/Los_Angeles'),
  name: '  Sam Rivera ',
  email: 'Sam@Example.com',
  age: '18',
  discord: 'sam_codes',
  joinedDiscord: true,
  team: '0',
  experience: 'some',
  languages: ['Python', 'Scratch'],
  rulesAgree: true,
}

const teen: RegistrationValues = {
  ...adult,
  age: '14',
  guardianName: 'Alex Rivera',
  guardianEmail: 'parent@example.com',
  guardianConsent: true,
}

describe('parseAge', () => {
  it('reads whole numbers and rejects anything else', () => {
    expect(parseAge(' 15 ')).toBe(15)
    expect(parseAge('15.5')).toBeNull()
    expect(parseAge('fifteen')).toBeNull()
    expect(parseAge('')).toBeNull()
  })
})

describe('validateRegistration', () => {
  it('passes a complete adult registration', () => {
    expect(validateRegistration(adult)).toEqual({})
  })

  it('flags every missing required answer on an empty form', () => {
    const errors = validateRegistration(emptyRegistration())
    expect(Object.keys(errors).sort()).toEqual(['age', 'discord', 'email', 'experience', 'joinedDiscord', 'name', 'rulesAgree', 'team', 'timeZone'])
  })

  it('turns away anyone under 13', () => {
    expect(validateRegistration({ ...adult, age: '12' }).age).toMatch(/13 and up/)
  })

  it('asks under-18s for a parent or guardian', () => {
    const errors = validateRegistration({ ...adult, age: '15' })
    expect(errors.guardianName).toBeDefined()
    expect(errors.guardianEmail).toBeDefined()
    expect(errors.guardianConsent).toBeDefined()
    expect(validateRegistration(teen)).toEqual({})
  })

  it("won't take the student's own email as the guardian's", () => {
    expect(validateRegistration({ ...teen, guardianEmail: 'sam@example.com' }).guardianEmail).toMatch(/their email/)
  })

  it('asks people to join the Discord before registering', () => {
    expect(validateRegistration({ ...adult, joinedDiscord: false }).joinedDiscord).toBeDefined()
  })

  it('rejects a Discord name with spaces', () => {
    expect(validateRegistration({ ...adult, discord: 'sam codes' }).discord).toBeDefined()
  })
})

describe('needsGuardian', () => {
  it('is true from 13 to 17 only', () => {
    expect(needsGuardian({ age: '13' })).toBe(true)
    expect(needsGuardian({ age: '17' })).toBe(true)
    expect(needsGuardian({ age: '18' })).toBe(false)
    expect(needsGuardian({ age: '12' })).toBe(false)
  })
})

describe('registrationPayload', () => {
  const at = new Date('2026-12-06T12:00:00Z')

  it('trims answers, lower-cases emails and leaves guardian fields empty for adults', () => {
    const payload = registrationPayload({ ...adult, guardianEmail: 'stale@example.com' }, at)
    expect(payload).toMatchObject({ name: 'Sam Rivera', email: 'sam@example.com', age: 18, languages: 'Python, Scratch', guardianEmail: '', guardianConsent: null })
    expect(payload.submittedAt).toBe('2026-12-06T12:00:00.000Z')
  })

  it('keeps teammate names only when there are teammates', () => {
    expect(registrationPayload({ ...adult, team: '0', teammates: 'Jo' }, at).teammates).toBe('')
    expect(registrationPayload({ ...adult, team: '2', teammates: 'Jo, Kai' }, at).teammates).toBe('Jo, Kai')
    expect(registrationPayload({ ...adult, team: 'find' }, at).teammatesCount).toBe('looking for a team')
  })
})

describe('submitRegistration', () => {
  afterEach(() => vi.restoreAllMocks())

  it('does not send when sign-ups are not set up', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    expect(await submitRegistration(null, adult)).toBe('closed')
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('quietly drops bot submissions', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    expect(await submitRegistration('https://example.com/exec', { ...adult, website: 'spam.biz' })).toBe('spam')
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } })

  it('posts the payload as plain text and reads the reply', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: true }))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('sent')
    const [, init] = fetchSpy.mock.calls[0] ?? []
    expect(init?.mode).toBeUndefined()
    expect(new Headers(init?.headers).get('Content-Type')).toMatch(/^text\/plain/)
    expect(JSON.parse(String(init?.body)).discord).toBe('sam_codes')
  })

  it('treats a repeat sign-up like a new one, so the form never says who has registered', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: false, reason: 'duplicate' }))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('sent')
  })

  it('reports a busy sheet', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: false, reason: 'busy' }))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('busy')
  })

  it('reports sign-ups closed by the sheet', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ ok: false, reason: 'closed' }))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('closed')
  })

  it('treats any other refusal or an unreadable reply as failed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(reply({ ok: false, reason: 'invalid' }))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('failed')
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('<html>Sign in</html>'))
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('failed')
  })

  it('reports a network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(await submitRegistration('https://example.com/exec', adult)).toBe('failed')
  })
})
