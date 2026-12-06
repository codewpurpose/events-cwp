import type { CwpEvent } from '@/lib/events'

/*
 * Confirmed hackathon facts only. The date is not picked yet, so nothing here names one.
 * Prizes, roles and a day-by-day schedule are not confirmed either, so they stay off the site
 * until the team announces them.
 */

export const HACKATHON_SUMMARY =
  'A free, 3-day online hackathon for students ages 13 and up, on the CodeWithPurpose Discord. Solo or in a team of up to 3, any language, beginners welcome.'

export interface Fact {
  readonly title: string
  readonly body: string
}

export const HACKATHON_FACTS: readonly Fact[] = [
  { title: 'Free', body: 'No entry fee, like everything CodeWithPurpose runs.' },
  { title: 'Online, on Discord', body: 'Join from anywhere. Questions and updates happen in our Discord.' },
  { title: '3 days', body: 'Three days to build whatever you want.' },
  { title: 'Ages 13+', body: 'Open to students aged 13 and up.' },
  { title: 'Solo or teams of up to 3', body: 'Build on your own or team up with friends.' },
  { title: 'Any language', body: 'Python, JavaScript, Scratch, HTML and CSS, whatever you like to build with.' },
]

/** Short labels for chips. */
export const HACKATHON_CHIPS = ['Free', 'Online on Discord', '3 days', 'Ages 13+', 'Teams of up to 3', 'Any language', 'Beginners welcome'] as const

export const HACKATHON_STEPS: readonly Fact[] = [
  { title: 'Join the Discord', body: "That's where we'll announce the date and everything else first." },
  { title: "Find a team (or don't)", body: 'Go solo or team up with up to two other people.' },
  { title: 'Build something', body: 'Use the 3 days to make a project in any language.' },
  { title: 'Share it', body: 'Submit your project and show everyone what you made.' },
]

export interface FaqItem {
  readonly question: string
  readonly answer: string
}

export const HACKATHON_FAQ: readonly FaqItem[] = [
  {
    question: 'When is it?',
    answer: "We haven't picked a date yet. It will run for 3 days, and we'll announce the date in our Discord first.",
  },
  { question: 'Does it cost anything?', answer: "No. It's free to take part." },
  { question: 'Who can join?', answer: 'Students ages 13 and up.' },
  { question: 'Can I work in a team?', answer: 'Yes. Build solo or in a team of up to 3.' },
  { question: 'Which languages can I use?', answer: 'Any language you like.' },
  { question: "I've never coded much. Can I still join?", answer: 'Yes. Beginners are very welcome.' },
  { question: 'Where does it happen?', answer: 'Online, in the CodeWithPurpose Discord.' },
  { question: 'How do I sign up?', answer: 'Join our Discord. Sign-up details will be posted there once the date is set.' },
]

const HACKATHON = 'hackathon'

/** The hackathon row in the events sheet, dated or not. */
export function findHackathon(events: readonly CwpEvent[]): CwpEvent | null {
  return events.find((event) => event.category.trim().toLowerCase() === HACKATHON) ?? null
}

export type HackathonPhase = 'before' | 'live' | 'after' | 'unknown'

/** Where we are relative to the hackathon. 'unknown' while the date isn't set. */
export function hackathonPhase(event: CwpEvent | null, now: Date): HackathonPhase {
  if (!event?.start || !event.end || !event.endKnown) return 'unknown'
  if (now < event.start) return 'before'
  return now < event.end ? 'live' : 'after'
}
