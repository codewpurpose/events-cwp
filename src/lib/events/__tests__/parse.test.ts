import { describe, expect, test } from 'vitest'
import { parseEventsCsv, rowsToEvents } from '../parse'

const HEADER = ['Title', 'Date', 'Time', 'Image URL', 'Description', 'Category', 'RSVP link']

describe('rowsToEvents', () => {
  test('maps columns by header name, in any order', () => {
    const [event] = rowsToEvents([
      ['RSVP Link', 'Category', 'Title', 'Date', 'Time'],
      ['https://discord.gg/abc', 'Workshop', 'Intro to Python', '2026-12-05', '11 AM'],
    ])
    expect(event).toMatchObject({
      title: 'Intro to Python',
      category: 'Workshop',
      rsvpUrl: 'https://discord.gg/abc',
      dateLabel: '2026-12-05',
      timeLabel: '11 AM',
    })
    expect(event.start?.toISOString()).toBe('2026-12-05T19:00:00.000Z')
  })

  test('reads the original widget column order when there is no header row', () => {
    const [event] = rowsToEvents([
      ['Workshop', '2026-12-19', '11 AM - 12:30 PM', '/images/workshop.jpg', 'Build fast', 'Workshop', 'https://discord.gg/abc'],
    ])
    expect(event).toMatchObject({
      title: 'Workshop',
      imageUrl: '/images/workshop.jpg',
      description: 'Build fast',
      category: 'Workshop',
      rsvpUrl: 'https://discord.gg/abc',
      endKnown: true,
    })
  })

  test('skips the header, blank rows and rows without a title', () => {
    const events = rowsToEvents([HEADER, [], ['', '', ''], ['  ', '2026-12-05'], ['Real event', '2026-12-05']])
    expect(events.map((e) => e.title)).toEqual(['Real event'])
  })

  test('fills defaults for missing category, time, description and links', () => {
    const [event] = rowsToEvents([HEADER, ['Mystery meetup', '2026-12-05']])
    expect(event).toMatchObject({
      category: 'Event',
      timeLabel: '',
      description: '',
      imageUrl: null,
      rsvpUrl: null,
      location: '',
      allDay: true,
    })
  })

  test('keeps events with an unreadable date so they can show as TBA', () => {
    const [event] = rowsToEvents([HEADER, ['Coming soon', 'sometime in January']])
    expect(event.start).toBeNull()
    expect(event.dateLabel).toBe('sometime in January')
  })

  test('drops unsafe links', () => {
    const [event] = rowsToEvents([HEADER, ['Sneaky', '2026-12-05', '', 'javascript:alert(1)', '', '', 'javascript:alert(2)']])
    expect(event.imageUrl).toBeNull()
    expect(event.rsvpUrl).toBeNull()
  })

  test('reads optional end date, end time and location columns', () => {
    const [event] = rowsToEvents([
      ['Title', 'Date', 'Time', 'End Date', 'End Time', 'Location'],
      ['Mini Hackathon', '2026-12-11', '6 PM', '2026-12-13', '8 PM', 'Discord voice'],
    ])
    expect(event.end?.toISOString()).toBe('2026-12-14T04:00:00.000Z')
    expect(event.location).toBe('Discord voice')
  })

  test('gives every event a unique, URL-safe id', () => {
    const events = rowsToEvents([
      HEADER,
      ['Workshop!', '2026-12-05'],
      ['Workshop!', '2026-12-05'],
      ['Café Night', 'TBA'],
    ])
    const ids = events.map((e) => e.id)
    expect(new Set(ids).size).toBe(3)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(ids[0]).toBe('workshop-2026-12-05')
    expect(ids[2]).toBe('cafe-night')
  })
})

describe('parseEventsCsv', () => {
  test('parses published Google Sheet CSV text', () => {
    const csv = [
      'Title,Date,Time,Image URL,Description,Category,RSVP link',
      '"Mini Hackathon #1: Make Something Useless",12/11/2026,6:00 PM,,"Build the most useless thing, solo or in a team.",Hackathon,https://discord.gg/afeacFvkwd',
      '',
    ].join('\r\n')
    const [event] = parseEventsCsv(csv)
    expect(event.title).toBe('Mini Hackathon #1: Make Something Useless')
    expect(event.description).toBe('Build the most useless thing, solo or in a team.')
    expect(event.start?.toISOString()).toBe('2026-12-12T02:00:00.000Z')
  })
})
