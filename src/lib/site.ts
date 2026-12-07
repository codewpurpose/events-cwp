import { discordInviteUrl } from './discord'

const INVITE_CODE = process.env.CWP_DISCORD_INVITE?.trim() || 'afeacFvkwd'
/** The Google Form for "I'm interested" sign-ups. Empty hides the button until the form exists. */
const INTEREST_FORM_URL = process.env.CWP_INTEREST_FORM_URL?.trim() || ''
/** See scripts/registration-apps-script.gs for how to make this URL. */
const REGISTRATION_URL = process.env.CWP_REGISTRATION_URL?.trim() || ''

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
  /** The Google Apps Script web app that saves hackathon sign-ups to a sheet. Empty means sign-ups are closed. */
  registrationUrl: REGISTRATION_URL || null,
} as const
