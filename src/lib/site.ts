import { discordInviteUrl } from './discord'

const INVITE_CODE = process.env.CWP_DISCORD_INVITE?.trim() || 'afeacFvkwd'
/** The Google Form for "I'm interested" sign-ups. Empty hides the button until the form exists. */
const INTEREST_FORM_URL = process.env.CWP_INTEREST_FORM_URL?.trim() || ''
/**
 * The live sign-up web app (scripts/registration-apps-script.gs), which saves to the "CWP Hackathon
 * Registrations" Google Sheet. It's public by design: anyone can post a sign-up, nobody can read the
 * sheet through it. NEXT_PUBLIC_REGISTRATION_URL at build time overrides it, e.g. after moving the sheet.
 */
const DEFAULT_REGISTRATION_URL = 'https://script.google.com/macros/s/AKfycbxB-WRf3zx5mNH8ter3tia1cjpVX1t2NF97jpZLoKU6k1cZ3al9A0UbPtQuh16hLro/exec'
const REGISTRATION_URL = process.env.CWP_REGISTRATION_URL?.trim() || DEFAULT_REGISTRATION_URL

/** Site-wide facts. Only real, verifiable details belong here. */
export const SITE = {
  name: 'CWP Events',
  org: 'CodeWithPurpose',
  orgShort: 'CWP',
  orgUrl: 'https://codewithpurpose.org',
  tagline: 'Free, student-run coding events. Beginners welcome.',
  discordInviteCode: INVITE_CODE,
  discordUrl: discordInviteUrl(INVITE_CODE),
  ageNote: 'Ages 13+',
  timeZoneLabel: 'Pacific Time',
  email: 'team@codewithpurpose.org',
  instagramUrl: 'https://www.instagram.com/codewpurpose/',
  interestFormUrl: INTEREST_FORM_URL || null,
  /** The Google Apps Script web app that saves hackathon sign-ups to a sheet. Null means sign-ups are closed. */
  registrationUrl: REGISTRATION_URL || null,
} as const
