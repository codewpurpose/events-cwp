/**
 * CWP hackathon sign-ups -> Google Sheet.
 *
 * Setup (about 5 minutes, done once by whoever owns the CWP Google account):
 *   1. Make a new Google Sheet, e.g. "CWP Hackathon Registrations". Keep it private to the team:
 *      it holds students' and parents' emails.
 *   2. In the sheet: Extensions > Apps Script. Replace the code with this file and save.
 *   3. Deploy > New deployment > type "Web app".
 *        Execute as: Me.   Who has access: Anyone.
 *      Copy the web app URL (ends in /exec).
 *   4. Put that URL in DEFAULT_REGISTRATION_URL in src/lib/site.ts (or set
 *      NEXT_PUBLIC_REGISTRATION_URL where the site is built, which overrides it). The next deploy sends sign-ups there.
 *
 * The live copy runs in the "CWP Hackathon Registrations" sheet. Keep it the same as this file.
 *
 * To close sign-ups, set ACCEPTING below to false and deploy a new version (see below). The form
 * then tells people sign-ups aren't open.
 *
 * Each person can register once: a second sign-up with an email or Discord username already in the
 * sheet isn't saved. The reply is the same as for a new sign-up, so nobody can use the form to find
 * out who has registered. To let someone redo theirs, delete their row first.
 *
 * Anyone can post to the web app URL without using the site, so every answer is checked again here,
 * and only so many sign-ups are taken per minute and per hour.
 *
 * After editing this file in Apps Script, use Deploy > Manage deployments > Edit > New version,
 * so the same /exec URL runs the new code.
 */

const ACCEPTING = true
const SHEET_NAME = 'Registrations'
const MIN_AGE = 13
const ADULT_AGE = 18
const MAX_AGE = 99
/** Longer requests than this can't come from the form. */
const MAX_BODY = 10000
const MAX_PER_MINUTE = 20
const MAX_PER_HOUR = 200

// The same rules as src/lib/registration.ts. Change both together.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DISCORD = /^(?:[a-z0-9_.]{2,32}|.{2,32}#\d{4})$/i
const TEAM_CHOICES = ['0', '1', '2', 'looking for a team']
const EXPERIENCE_CHOICES = ['new', 'some', 'confident']

/** Column order in the sheet. Keys match registrationPayload() in src/lib/registration.ts. */
const COLUMNS = [
  ['submittedAt', 'Submitted at'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['age', 'Age'],
  ['discord', 'Discord'],
  ['joinedDiscord', 'In Discord'],
  ['timeZone', 'Time zone'],
  ['teammatesCount', 'Teammates'],
  ['teammates', 'Teammate names'],
  ['experience', 'Experience'],
  ['languages', 'Languages'],
  ['heardFrom', 'Heard from'],
  ['notes', 'Notes'],
  ['guardianName', 'Guardian name'],
  ['guardianEmail', 'Guardian email'],
  ['guardianConsent', 'Guardian OK'],
  ['shareConsent', 'OK to share project'],
]

function doPost(e) {
  if (!ACCEPTING) return reply({ ok: false, reason: 'closed' })
  const data = readBody(e)
  if (!data) return reply({ ok: false, reason: 'invalid' })
  // The hidden field only bots fill in. Say it worked, so they don't try something else.
  if (data.website) return reply({ ok: true })
  if (!isValid(data)) return reply({ ok: false, reason: 'invalid' })

  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(10000)
  } catch (error) {
    return reply({ ok: false, reason: 'busy' })
  }
  try {
    if (isOverLimit()) return reply({ ok: false, reason: 'busy' })
    const sheet = registrationSheet()
    if (!alreadyRegistered(sheet, data)) sheet.appendRow(toRow(data))
  } finally {
    lock.releaseLock()
  }
  return reply({ ok: true })
}

/** The posted JSON object, or null if it is too long, unreadable or not an object. */
function readBody(e) {
  const body = e && e.postData && e.postData.contents
  if (typeof body !== 'string' || body.length > MAX_BODY) return null
  try {
    const data = JSON.parse(body)
    return typeof data === 'object' && data !== null && !Array.isArray(data) ? data : null
  } catch (error) {
    return null
  }
}

/** A string with something in it, up to `max` characters. */
function isText(value, max) {
  return typeof value === 'string' && value.trim() !== '' && value.length <= max
}

/** Left out, or a string up to `max` characters. */
function isOptionalText(value, max) {
  return value === undefined || value === null || (typeof value === 'string' && value.length <= max)
}

function isEmail(value) {
  return isText(value, 254) && EMAIL.test(value.trim())
}

function isValid(data) {
  return (
    isText(data.name, 80) &&
    isEmail(data.email) &&
    Number.isInteger(data.age) &&
    data.age >= MIN_AGE &&
    data.age <= MAX_AGE &&
    isText(data.discord, 37) &&
    DISCORD.test(data.discord.trim()) &&
    data.joinedDiscord === true &&
    isText(data.timeZone, 100) &&
    TEAM_CHOICES.includes(data.teammatesCount) &&
    EXPERIENCE_CHOICES.includes(data.experience) &&
    isOptionalText(data.teammates, 200) &&
    isOptionalText(data.languages, 200) &&
    isOptionalText(data.heardFrom, 50) &&
    isOptionalText(data.notes, 500) &&
    typeof data.shareConsent === 'boolean' &&
    (data.age >= ADULT_AGE || hasGuardian(data))
  )
}

function hasGuardian(data) {
  return (
    isText(data.guardianName, 80) &&
    isEmail(data.guardianEmail) &&
    normalise(data.guardianEmail) !== normalise(data.email) &&
    data.guardianConsent === true
  )
}

/** Counts this sign-up, and says whether this minute or hour has had too many. Call it inside the lock. */
function isOverLimit() {
  const cache = CacheService.getScriptCache()
  const now = Date.now()
  const windows = [
    { key: 'minute-' + Math.floor(now / 60000), max: MAX_PER_MINUTE, seconds: 120 },
    { key: 'hour-' + Math.floor(now / 3600000), max: MAX_PER_HOUR, seconds: 7200 },
  ]
  const counts = windows.map(({ key }) => Number(cache.get(key)) || 0)
  if (windows.some(({ max }, index) => counts[index] >= max)) return true
  windows.forEach(({ key, seconds }, index) => cache.put(key, String(counts[index] + 1), seconds))
  return false
}

/** The answers in column order. The time comes from here, not from the request. */
function toRow(data) {
  const isAdult = data.age >= ADULT_AGE
  const answers = Object.assign({}, data, { submittedAt: new Date().toISOString() })
  if (isAdult) Object.assign(answers, { guardianName: '', guardianEmail: '', guardianConsent: '' })
  return COLUMNS.map(([key]) => toCell(answers[key]))
}

/** Sheets would run an answer like "=IMPORTXML(...)" as a formula, so a leading ' keeps it as text. */
function toCell(value) {
  const text = String(value === null || value === undefined ? '' : value)
  return /^\s*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text
}

/** True if the sheet already has this email or Discord username (case and spaces ignored). */
function alreadyRegistered(sheet, data) {
  const lastRow = sheet.getLastRow()
  if (lastRow < 2) return false
  const keys = COLUMNS.map(([key]) => key)
  const emailColumn = keys.indexOf('email')
  const discordColumn = keys.indexOf('discord')
  const email = normalise(data.email)
  const discord = normalise(data.discord)
  const rows = sheet.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues()
  return rows.some((row) => normalise(row[emailColumn]) === email || normalise(row[discordColumn]) === discord)
}

function normalise(value) {
  return String(value === null || value === undefined ? '' : value).trim().replace(/^'/, '').toLowerCase()
}

/** Lets you open the /exec URL in a browser to check the deployment is live. */
function doGet() {
  return reply({ ok: true, accepting: ACCEPTING })
}

function registrationSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(([, header]) => header))
    sheet.setFrozenRows(1)
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold')
  }
  return sheet
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}
