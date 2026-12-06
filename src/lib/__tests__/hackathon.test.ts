import { describe, expect, it } from 'vitest'
import type { CwpEvent } from '@/lib/events'
import { HACKATHON_FAQ, HACKATHON_SUMMARY, findHackathon, hackathonPhase } from '@/lib/hackathon'

const base: CwpEvent = {
  id: 'h',
  title: 'CWP Mini Hackathon #1',
  description: '',
  category: 'Hackathon',
  imageUrl: null,
  rsvpUrl: null,
  location: '',
  dateLabel: '',
  timeLabel: '',
  start: null,
  end: null,
  allDay: false,
  endKnown: false,
}

describe('findHackathon', () => {
  it('finds the hackathon row even before it has a date', () => {
    const other = { ...base, id: 'o', category: 'Workshop' }
    expect(findHackathon([other, base])?.id).toBe('h')
  })

  it('returns null when there is no hackathon row', () => {
    expect(findHackathon([{ ...base, category: 'Workshop' }])).toBeNull()
  })
})

describe('hackathonPhase', () => {
  const start = new Date('2027-01-08T17:00:00Z')
  const end = new Date('2027-01-11T17:00:00Z')
  const dated = { ...base, start, end, endKnown: true }

  it('is unknown while the date is not set', () => {
    expect(hackathonPhase(base, new Date())).toBe('unknown')
    expect(hackathonPhase(null, new Date())).toBe('unknown')
  })

  it('moves from before to live to after', () => {
    expect(hackathonPhase(dated, new Date('2027-01-01T00:00:00Z'))).toBe('before')
    expect(hackathonPhase(dated, new Date('2027-01-09T00:00:00Z'))).toBe('live')
    expect(hackathonPhase(dated, new Date('2027-01-12T00:00:00Z'))).toBe('after')
  })
})

describe('hackathon copy', () => {
  it('never names a date, prize or schedule that has not been confirmed', () => {
    const copy = [HACKATHON_SUMMARY, ...HACKATHON_FAQ.flatMap((item) => [item.question, item.answer])].join(' ')
    expect(copy).not.toMatch(/\b(19|20)\d\d\b/)
    expect(copy).not.toMatch(/prize|winner|saturday|weekly/i)
  })
})
