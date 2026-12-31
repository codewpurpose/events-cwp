// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyRegistration, registrationPayload, type RegistrationValues } from '@/lib/registration'

/* Runs the real Apps Script file with stand-ins for Google's services. Nothing leaves the test. */

const SOURCE = readFileSync(resolve(process.cwd(), 'scripts/registration-apps-script.gs'), 'utf8')

interface Reply {
  readonly ok: boolean
  readonly reason?: string
}

function loadScript({ lockFails = false } = {}) {
  const rows: unknown[][] = []
  const cache = new Map<string, string>()
  const releaseLock = vi.fn()
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (row: unknown[]) => void rows.push(row),
    setFrozenRows: () => undefined,
    getRange: (row: number, _column: number, count: number) => ({
      setFontWeight: () => undefined,
      getValues: () => rows.slice(row - 1, row - 1 + count),
    }),
  }
  const services = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet, insertSheet: () => sheet }) },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {
          if (lockFails) throw new Error('Lock timeout')
        },
        releaseLock,
      }),
    },
    CacheService: {
      getScriptCache: () => ({ get: (key: string) => cache.get(key) ?? null, put: (key: string, value: string) => void cache.set(key, value) }),
    },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text: string) => ({ setMimeType: () => text }) },
  }
  const names = Object.keys(services)
  // oxlint-disable-next-line no-new-func -- the .gs file is a plain script with no exports.
  const doPost = new Function(...names, `${SOURCE}\nreturn doPost`)(...Object.values(services)) as (event: unknown) => string
  const postRaw = (contents: string) => JSON.parse(doPost({ postData: { contents } })) as Reply
  return {
    postRaw,
    post: (data: unknown) => postRaw(JSON.stringify(data)),
    /** Saved sign-ups, keyed by column heading. */
    saved: () => rows.slice(1).map((row) => Object.fromEntries(row.map((cell, index) => [String(rows[0]?.[index]), cell]))),
    releaseLock,
  }
}

const values: RegistrationValues = {
  ...emptyRegistration('America/Los_Angeles'),
  name: 'Sam Rivera',
  email: 'sam@example.com',
  age: '18',
  discord: 'sam_codes',
  joinedDiscord: true,
  team: '0',
  experience: 'some',
  languages: ['Python'],
  rulesAgree: true,
}
const adult = registrationPayload(values, new Date('2020-01-01T00:00:00Z'))
const teen = registrationPayload({ ...values, age: '14', guardianName: 'Alex', guardianEmail: 'alex@example.com', guardianConsent: true }, new Date())

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-06T12:00:00Z'))
})
afterEach(() => vi.useRealTimers())

describe('registration Apps Script', () => {
  it('saves what the form sends, with its own time', () => {
    const script = loadScript()
    expect(script.post(adult)).toEqual({ ok: true })
    expect(script.post({ ...teen, email: 'teen@example.com', discord: 'teen_codes' })).toEqual({ ok: true })
    expect(script.saved()).toHaveLength(2)
    expect(script.saved()[0]).toMatchObject({ Name: 'Sam Rivera', Age: '18', 'Submitted at': '2026-12-06T12:00:00.000Z', 'Guardian email': '' })
    expect(script.saved()[1]).toMatchObject({ 'Guardian email': 'alex@example.com' })
    expect(script.releaseLock).toHaveBeenCalledTimes(2)
  })

  it('answers a repeat like a new sign-up, but saves only the first', () => {
    const script = loadScript()
    const first = script.post(adult)
    expect(script.post({ ...adult, email: ' SAM@example.com ', discord: 'other' })).toEqual(first)
    expect(script.post({ ...adult, email: 'new@example.com', discord: 'Sam_Codes' })).toEqual(first)
    expect(script.saved()).toHaveLength(1)
  })

  it('tells bots it worked, and saves nothing', () => {
    const script = loadScript()
    expect(script.post({ ...adult, website: 'spam.biz' })).toEqual({ ok: true })
    expect(script.saved()).toHaveLength(0)
  })

  it.each([
    ['no name', { name: ' ' }],
    ['a long name', { name: 'x'.repeat(81) }],
    ['a bad email', { email: 'nope' }],
    ['a long email', { email: `${'x'.repeat(250)}@a.co` }],
    ['an age under 13', { age: 12 }],
    ['an age over 99', { age: 100 }],
    ['a part year', { age: 18.5 }],
    ['an age as text', { age: '18' }],
    ['a bad Discord name', { discord: 'sam codes' }],
    ['not in the Discord', { joinedDiscord: 'true' }],
    ['no time zone', { timeZone: '' }],
    ['an unknown team size', { teammatesCount: '9' }],
    ['unknown experience', { experience: 'expert' }],
    ['notes that are too long', { notes: 'x'.repeat(501) }],
    ['notes that are not text', { notes: { a: 1 } }],
    ['no share answer', { shareConsent: null }],
    ['under 18 with no guardian', { age: 17 }],
  ])('refuses %s', (_name, change) => {
    const script = loadScript()
    expect(script.post({ ...adult, ...change })).toEqual({ ok: false, reason: 'invalid' })
    expect(script.saved()).toHaveLength(0)
  })

  it("refuses the student's own email, or no consent, for the guardian", () => {
    const script = loadScript()
    expect(script.post({ ...teen, guardianEmail: 'SAM@example.com' }).reason).toBe('invalid')
    expect(script.post({ ...teen, guardianConsent: false }).reason).toBe('invalid')
  })

  it.each([['broken JSON', '{'], ['a list', '[]'], ['null', 'null'], ['a huge body', JSON.stringify({ ...adult, extra: 'x'.repeat(10000) })]])('refuses %s', (_name, body) => {
    expect(loadScript().postRaw(body)).toEqual({ ok: false, reason: 'invalid' })
  })

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '  =1+1', '\t=1', '\nhello'])('saves %j as text, not a formula', (notes) => {
    const script = loadScript()
    script.post({ ...adult, notes })
    expect(script.saved()[0]?.Notes).toBe(`'${notes}`)
  })

  it('takes 20 sign-ups a minute, then asks people to wait', () => {
    const script = loadScript()
    const send = (n: number) => script.post({ ...adult, email: `p${n}@example.com`, discord: `person_${n}` })
    for (let n = 0; n < 20; n++) expect(send(n).ok).toBe(true)
    expect(send(20)).toEqual({ ok: false, reason: 'busy' })
    vi.advanceTimersByTime(60_000)
    expect(send(20).ok).toBe(true)
    expect(script.saved()).toHaveLength(21)
  })

  it('takes 200 sign-ups an hour', () => {
    const script = loadScript()
    const results: Reply[] = []
    for (let n = 0; n < 201; n++) {
      results.push(script.post({ ...adult, email: `p${n}@example.com`, discord: `person_${n}` }))
      if (n % 20 === 19) vi.advanceTimersByTime(60_000)
    }
    expect(results.filter((result) => result.ok)).toHaveLength(200)
    expect(results.at(-1)).toEqual({ ok: false, reason: 'busy' })
  })

  it('says it is busy when it cannot get the lock', () => {
    const script = loadScript({ lockFails: true })
    expect(script.post(adult)).toEqual({ ok: false, reason: 'busy' })
    expect(script.releaseLock).not.toHaveBeenCalled()
  })
})
