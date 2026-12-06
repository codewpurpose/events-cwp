const LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])
const BARE_DOMAIN = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#]|$)/i
const FRAGMENT = /^#[\w-]*$/
// "/path" is same-site; "//host" and "/\host" are treated by browsers as other sites.
const ROOT_RELATIVE = /^\/(?![/\\])/

/**
 * Returns a link that is safe to put in an href, or null.
 * Allows http(s), mailto, same-page "#anchors" and "/paths"; adds https:// to bare domains.
 * Blocks javascript:, data: and anything else that could run code.
 */
export function safeUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value || /\s/.test(value)) return null
  if (FRAGMENT.test(value) || ROOT_RELATIVE.test(value)) return value

  const candidate = BARE_DOMAIN.test(value) ? `https://${value}` : value
  try {
    const url = new URL(candidate)
    return LINK_PROTOCOLS.has(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

const DRIVE_FILE_PATH = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/
const DRIVE_ID_QUERY = /^https:\/\/drive\.google\.com\/(?:open|uc)\?/
const DRIVE_ID = /^[\w-]+$/

function driveFileId(url: string): string | null {
  const fromPath = DRIVE_FILE_PATH.exec(url)
  if (fromPath) return fromPath[1]
  if (!DRIVE_ID_QUERY.test(url)) return null
  const id = new URL(url).searchParams.get('id')
  return id && DRIVE_ID.test(id) ? id : null
}

/**
 * Like safeUrl, for images. Google Drive "share" links point at a viewer page,
 * so they're rewritten to Drive's thumbnail endpoint, which serves the image itself.
 */
export function normalizeImageUrl(raw: string): string | null {
  const url = safeUrl(raw)
  if (!url || url.startsWith('mailto:') || url.startsWith('#')) return null
  const id = driveFileId(url)
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600` : url
}
