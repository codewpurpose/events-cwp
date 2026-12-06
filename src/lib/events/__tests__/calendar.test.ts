import { afterEach, describe, expect, test, vi } from 'vitest'
import { buildIcs, downloadIcs, googleCalendarUrl } from '../calendar'
import { makeEvent } from './fixtures'

const hackathonFields = {
  id: 'mini-hackathon-1-2026-12-11',
  title: 'Mini Hackathon #1: Make Something Useless',
  description: 'Build, ship; have fun\nBeginners welcome',
  start: '2026-12-12T02:00:00.000Z',
  end: '2026-12-14T04:00:00.000Z',
  endKnown: true,
  rsvpUrl: 'https://discord.gg/afeacFvkwd',
}
const allDayFields = { id: 'all-day', start: '2026-12-11T08:00:00.000Z', end: '2026-12-12T08:00:00.000Z', allDay: true }
const hackathon = makeEvent(hackathonFields)
const allDay = makeEvent(allDayFields)
const stamp = { now: new Date('2026-12-02T12:00:00.000Z') }
const unfold = (ics: string) => ics.replace(/\r\n /g, '')

describe('googleCalendarUrl', () => {
  test('uses UTC times and the Pacific time zone', () => {
    const url = new URL(googleCalendarUrl(hackathon) ?? '')
    expect(`${url.origin}${url.pathname}`).toBe('https://calendar.google.com/calendar/render')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('text')).toBe(hackathon.title)
    expect(url.searchParams.get('dates')).toBe('20261212T020000Z/20261214T040000Z')
    expect(url.searchParams.get('ctz')).toBe('America/Los_Angeles')
    expect(url.searchParams.get('details')).toContain('RSVP: https://discord.gg/afeacFvkwd')
    expect(url.searchParams.get('location')).toBe('Online · CodeWithPurpose Discord')
  })

  test('uses date-only values for all-day events', () => {
    expect(new URL(googleCalendarUrl(allDay) ?? '').searchParams.get('dates')).toBe('20261211/20261212')
  })

  test('uses the event location when there is one', () => {
    const inPerson = makeEvent({ ...allDayFields, location: 'Room 204' })
    expect(new URL(googleCalendarUrl(inPerson) ?? '').searchParams.get('location')).toBe('Room 204')
  })

  test('returns null without a date', () => {
    expect(googleCalendarUrl(makeEvent())).toBeNull()
  })
})

describe('buildIcs', () => {
  test('writes a calendar file with CRLF lines, UTC times and escaped text', () => {
    const ics = buildIcs(hackathon, stamp) ?? ''
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('\r\nDTSTART:20261212T020000Z\r\n')
    expect(ics).toContain('\r\nDTEND:20261214T040000Z\r\n')
    expect(ics).toContain('\r\nDTSTAMP:20261202T120000Z\r\n')
    expect(ics).toContain('\r\nUID:mini-hackathon-1-2026-12-11@codewithpurpose.org\r\n')
    const flat = unfold(ics)
    expect(flat).toContain('SUMMARY:Mini Hackathon #1: Make Something Useless')
    expect(flat).toContain('DESCRIPTION:Build\\, ship\\; have fun\\nBeginners welcome\\n\\nRSVP: https://discord.gg/afeacFvkwd')
    expect(flat).toContain('URL:https://discord.gg/afeacFvkwd')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })

  test('folds long lines to 75 bytes without splitting characters', () => {
    const long = makeEvent({ ...hackathonFields, description: `${'x'.repeat(120)}é${'🎉'.repeat(40)}` })
    const ics = buildIcs(long, stamp) ?? ''
    for (const line of ics.split('\r\n')) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    }
    expect(unfold(ics)).toContain(`DESCRIPTION:${'x'.repeat(120)}é${'🎉'.repeat(40)}`)
  })

  test('uses date values for all-day events', () => {
    const ics = buildIcs(allDay, stamp) ?? ''
    expect(ics).toContain('\r\nDTSTART;VALUE=DATE:20261211\r\n')
    expect(ics).toContain('\r\nDTEND;VALUE=DATE:20261212\r\n')
  })

  test('returns null without a date', () => {
    expect(buildIcs(makeEvent(), stamp)).toBeNull()
  })
})

describe('downloadIcs', () => {
  const originalCreate = URL.createObjectURL
  const originalRevoke = URL.revokeObjectURL

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    URL.createObjectURL = originalCreate
    URL.revokeObjectURL = originalRevoke
  })

  test('downloads the event as an .ics file', () => {
    vi.useFakeTimers()
    const createObjectURL = vi.fn(() => 'blob:cwp-test')
    const revokeObjectURL = vi.fn()
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    expect(downloadIcs(hackathon)).toBe(true)

    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(click).toHaveBeenCalledOnce()
    const anchor = click.mock.contexts[0] as HTMLAnchorElement
    expect(anchor.download).toBe('mini-hackathon-1-2026-12-11.ics')
    expect(anchor.isConnected).toBe(false)
    vi.runAllTimers()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:cwp-test')
  })

  test('does nothing for an undated event', () => {
    expect(downloadIcs(makeEvent())).toBe(false)
  })
})
