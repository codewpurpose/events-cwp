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
 *   4. Put that URL in DEFAULT_REGISTRATION_URL in src/lib/site.ts (or set a REGISTRATION_URL repo
 *      variable in GitHub, which overrides it). The next deploy sends sign-ups there.
 *
 * The live copy runs in the "CWP Hackathon Registrations" sheet. Keep it the same as this file.
 *
 * To close sign-ups, set ACCEPTING below to false and deploy a new version (see below). The form
 * then tells people sign-ups aren't open.
 *
 * Each person can register once: a second sign-up with an email or Discord username already in the
 * sheet is refused, and the site tells them they're already registered. To let someone redo theirs,
 * delete their row first.
 *
 * After editing this file in Apps Script, use Deploy > Manage deployments > Edit > New version,
 * so the same /exec URL runs the new code.
 */

const ACCEPTING = true
const SHEET_NAME = 'Registrations'
const MIN_AGE = 13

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
  let data
  try {
    data = JSON.parse(e.postData.contents)
  } catch (error) {
    return reply({ ok: false, reason: 'bad json' })
  }
  // The site checks everything first; this only stops obvious junk reaching the sheet.
  if (!data.name || !data.email || !data.discord || !(Number(data.age) >= MIN_AGE)) {
    return reply({ ok: false, reason: 'missing fields' })
  }

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const sheet = registrationSheet()
    if (alreadyRegistered(sheet, data)) return reply({ ok: false, reason: 'duplicate' })
    // Leading = + - @ would make Sheets treat an answer as a formula, so prefix those with '.
    const row = COLUMNS.map(([key]) => {
      const value = data[key] === null || data[key] === undefined ? '' : data[key]
      return typeof value === 'string' && /^[=+\-@]/.test(value) ? "'" + value.slice(0, 500) : String(value).slice(0, 500)
    })
    sheet.appendRow(row)
  } finally {
    lock.releaseLock()
  }
  return reply({ ok: true })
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
