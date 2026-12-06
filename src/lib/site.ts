import { discordInviteUrl } from './discord'

const INVITE_CODE = import.meta.env.VITE_DISCORD_INVITE?.trim() || 'afeacFvkwd'
/** The Google Form for "I'm interested" sign-ups. Empty hides the button until the form exists. */
const INTEREST_FORM_URL = import.meta.env.VITE_INTEREST_FORM_URL?.trim() || ''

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
} as const
