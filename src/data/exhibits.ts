import type { RenderName } from '@/lib/renders'

export interface Exhibit {
  readonly id: string
  readonly placard: string
  readonly headline: string
  readonly line: string
  readonly render: RenderName
}

/** Gallery copy from docs/research/brand-content.md (c6). Facts only, no invented details. */
export const EXHIBITS: readonly Exhibit[] = [
  {
    id: 'mouse',
    placard: 'Exhibit 01 · 1964',
    headline: 'The first mouse was made of wood.',
    line: 'Doug Engelbart dreamed it up and Bill English built it from a block of wood, with two metal wheels underneath.',
    render: 'wooden-mouse',
  },
  {
    id: 'apollo',
    placard: 'Exhibit 02 · 1969',
    headline: 'The Moon-landing computer crashed. Twice.',
    line: "Minutes from touchdown, Apollo 11's computer threw 1202 and 1201 alarms. Margaret Hamilton's team had built the software to drop less important jobs and restart, so the landing went on.",
    render: 'alarm-1202',
  },
  {
    id: 'spam',
    placard: 'Exhibit 03 · 1970',
    headline: 'Junk email is named after singing Vikings.',
    line: 'A 1970 comedy sketch had Vikings chanting "spam" until nobody could hear anything else. Early internet users never forgot.',
    render: 'can-tower',
  },
  {
    id: 'bluetooth',
    placard: 'Exhibit 04 · 1997',
    headline: "There's a Viking king in your earbuds.",
    line: 'Engineers borrowed the nickname of King Harald "Bluetooth", who united Denmark and Norway, as a temporary code name. It stuck.',
    render: 'blue-tooth',
  },
  {
    id: 'moth',
    placard: 'Exhibit 05 · 1947',
    headline: 'The first computer bug was a real moth.',
    line: "Grace Hopper's team found it stuck in relay 70 of the Harvard Mark II and taped it into the logbook.",
    render: 'logbook',
  },
  {
    id: 'coffee',
    placard: 'Exhibit 06 · 1991',
    headline: 'The first webcam watched a coffee pot.',
    line: 'Cambridge scientists were tired of walking to an empty pot, so they pointed a camera at it.',
    render: 'first-webcam',
  },
]
