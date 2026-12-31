/*
 * Hackathon registration: the questions, their checks and what gets sent. Kept free of React so
 * the rules can be tested on their own. Only confirmed facts: ages 13+, solo or teams of up to 3.
 */

export const MIN_AGE = 13
/** Under this age we ask for a parent or guardian's email and OK. */
export const ADULT_AGE = 18
const MAX_AGE = 99
const MAX_NAME = 80
const MAX_NOTES = 500

export const TEAM_OPTIONS = [
  { value: '0', label: 'Just me', hint: 'Build solo' },
  { value: '1', label: '1 teammate', hint: 'A team of 2' },
  { value: '2', label: '2 teammates', hint: 'A team of 3' },
  { value: 'find', label: 'Help me find a team', hint: "We'll match you up" },
] as const
export type TeamChoice = (typeof TEAM_OPTIONS)[number]['value']

export const EXPERIENCE_OPTIONS = [
  { value: 'new', label: 'Brand new', hint: "I've barely coded" },
  { value: 'some', label: 'Some', hint: "I've made a few things" },
  { value: 'confident', label: 'Confident', hint: "I've built real projects" },
] as const
export type Experience = (typeof EXPERIENCE_OPTIONS)[number]['value']

export const LANGUAGE_OPTIONS = ['Python', 'JavaScript', 'HTML & CSS', 'Scratch', 'Java', 'C++', 'Not sure yet'] as const

export const HEARD_FROM_OPTIONS = ['Discord', 'Instagram', 'A friend', 'School', 'A CodeWithPurpose course', 'Somewhere else'] as const

export interface RegistrationValues {
  readonly name: string
  readonly email: string
  readonly age: string
  readonly discord: string
  /** Ticked once they're in the CWP Discord, where the hackathon runs. */
  readonly joinedDiscord: boolean
  readonly timeZone: string
  readonly team: TeamChoice | ''
  readonly teammates: string
  readonly experience: Experience | ''
  readonly languages: readonly string[]
  readonly heardFrom: string
  readonly notes: string
  readonly guardianName: string
  readonly guardianEmail: string
  readonly guardianConsent: boolean
  readonly rulesAgree: boolean
  readonly shareConsent: boolean
  /** Hidden from people; bots fill it in. */
  readonly website: string
}

export type RegistrationField = keyof RegistrationValues
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export function emptyRegistration(timeZone = ''): RegistrationValues {
  return {
    name: '',
    email: '',
    age: '',
    discord: '',
    joinedDiscord: false,
    timeZone,
    team: '',
    teammates: '',
    experience: '',
    languages: [],
    heardFrom: '',
    notes: '',
    guardianName: '',
    guardianEmail: '',
    guardianConsent: false,
    rulesAgree: false,
    shareConsent: false,
    website: '',
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Discord's new usernames: 2-32 of a-z, 0-9, "_" and ".". Old "name#1234" tags still pass. */
const DISCORD = /^(?:[a-z0-9_.]{2,32}|.{2,32}#\d{4})$/i

/** The age as a whole number, or null if it isn't one. */
export function parseAge(age: string): number | null {
  const trimmed = age.trim()
  if (!/^\d{1,3}$/.test(trimmed)) return null
  return Number(trimmed)
}

export function needsGuardian(values: Pick<RegistrationValues, 'age'>): boolean {
  const age = parseAge(values.age)
  return age !== null && age >= MIN_AGE && age < ADULT_AGE
}

export function hasTeammates(team: RegistrationValues['team']): boolean {
  return team === '1' || team === '2'
}

function checkAge(age: string): string | undefined {
  const parsed = parseAge(age)
  if (parsed === null) return 'Enter your age as a number.'
  if (parsed < MIN_AGE) return `The hackathon is for ages ${MIN_AGE} and up.`
  if (parsed > MAX_AGE) return 'Enter your real age.'
  return undefined
}

/** Every problem with the form, keyed by field. Empty means it can be sent. */
export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter your name.'
  else if (name.length > MAX_NAME) errors.name = `Keep it under ${MAX_NAME} characters.`

  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter an email like you@example.com.'
  const ageError = checkAge(values.age)
  if (ageError) errors.age = ageError
  if (!DISCORD.test(values.discord.trim())) errors.discord = 'Enter your Discord username, like coolcoder_42.'
  if (!values.joinedDiscord) errors.joinedDiscord = 'Join the Discord first, then tick this.'
  if (!values.timeZone.trim()) errors.timeZone = 'Tell us your time zone or city.'
  if (!values.team) errors.team = 'Pick how many teammates you’ll have.'
  if (!values.experience) errors.experience = 'Pick the one closest to you.'
  if (values.notes.length > MAX_NOTES) errors.notes = `Keep it under ${MAX_NOTES} characters.`

  if (needsGuardian(values)) {
    if (!values.guardianName.trim()) errors.guardianName = 'Enter your parent or guardian’s name.'
    const guardianEmail = values.guardianEmail.trim()
    if (!EMAIL.test(guardianEmail)) errors.guardianEmail = 'Enter their email.'
    else if (guardianEmail.toLowerCase() === values.email.trim().toLowerCase()) errors.guardianEmail = 'Use their email, not yours.'
    if (!values.guardianConsent) errors.guardianConsent = 'Ask a parent or guardian first, then tick this.'
  }
  if (!values.rulesAgree) errors.rulesAgree = 'Tick this to register.'
  return errors
}

/** What goes to the sign-up sheet: trimmed, with guardian details only when they apply. */
export function registrationPayload(values: RegistrationValues, submittedAt: Date) {
  const guardian = needsGuardian(values)
  return {
    submittedAt: submittedAt.toISOString(),
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    age: parseAge(values.age),
    discord: values.discord.trim(),
    joinedDiscord: values.joinedDiscord,
    timeZone: values.timeZone.trim(),
    teammatesCount: values.team === 'find' ? 'looking for a team' : values.team,
    teammates: hasTeammates(values.team) ? values.teammates.trim() : '',
    experience: values.experience,
    languages: values.languages.join(', '),
    heardFrom: values.heardFrom,
    notes: values.notes.trim(),
    guardianName: guardian ? values.guardianName.trim() : '',
    guardianEmail: guardian ? values.guardianEmail.trim().toLowerCase() : '',
    guardianConsent: guardian ? values.guardianConsent : null,
    shareConsent: values.shareConsent,
  }
}

/** 'busy': the sheet is taking too many sign-ups right now, so try again shortly. */
export type RegistrationResult = 'sent' | 'spam' | 'closed' | 'busy' | 'failed'

/** 'duplicate' is only sent by older copies of the script. It counts as sent, so the form never says who has registered. */
const REPLY_RESULTS: Readonly<Record<string, RegistrationResult>> = { duplicate: 'sent', closed: 'closed', busy: 'busy' }

/** The Apps Script reply, `{ ok, reason }`, turned into a result. Anything unreadable counts as failed. */
async function readReply(response: Response): Promise<RegistrationResult> {
  try {
    const reply: unknown = await response.json()
    if (typeof reply !== 'object' || reply === null) return 'failed'
    const { ok, reason } = reply as { ok?: unknown; reason?: unknown }
    if (ok === true) return 'sent'
    return (typeof reason === 'string' && REPLY_RESULTS[reason]) || 'failed'
  } catch (error) {
    console.error('CWP registration: the sign-up sheet sent back something unexpected', error)
    return 'failed'
  }
}

/**
 * Sends the form to the Google Apps Script web app (scripts/registration-apps-script.gs) and reads
 * its reply. A plain-text POST is a "simple" request, so the browser sends it without a CORS
 * preflight (which Apps Script can't answer), and Apps Script's reply allows any origin to read it.
 */
export async function submitRegistration(endpoint: string | null, values: RegistrationValues, now = new Date()): Promise<RegistrationResult> {
  if (values.website) return 'spam'
  if (!endpoint) return 'closed'
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(registrationPayload(values, now)),
    })
    return await readReply(response)
  } catch (error) {
    console.error('CWP registration: could not send the form', error)
    return 'failed'
  }
}
