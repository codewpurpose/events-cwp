import { publicPath } from './publicPath'

/**
 * Stills from CodeWithPurpose's own 3D shorts, exported to public/img/renders as WebP
 * (<name>.webp is 720w, plus -360, -540 and -1080). See docs/research/brand-content.md (e1).
 */
export type RenderName =
  | 'mouse-sea'
  | 'wooden-mouse'
  | 'big-demo'
  | 'alarm-1202'
  | 'overload'
  | 'can-tower'
  | 'viking-chorus'
  | 'viking-face'
  | 'blue-tooth'
  | 'moth'
  | 'logbook'
  | 'globe'
  | 'first-webcam'
  | 'arcade'

export interface RenderInfo {
  readonly alt: string
  /** CSS object-position that keeps the subject in frame when cropped. */
  readonly focus: string
  /** Average color, shown while the image loads. */
  readonly avg: string
}

export type RenderWidth = 360 | 540 | 720 | 1080

const WIDTHS: readonly RenderWidth[] = [360, 540, 720, 1080]

export const RENDERS: Readonly<Record<RenderName, RenderInfo>> = {
  'mouse-sea': { alt: '3D render: the 1964 wooden mouse alone in a sea of modern pastel mice', focus: '50% 50%', avg: '#2c3245' },
  'wooden-mouse': { alt: '3D render: a wooden mouse close-up on a black studio floor', focus: '50% 50%', avg: '#3c3530' },
  'big-demo': { alt: '3D render: a green auditorium of silhouettes facing a giant screen', focus: '50% 55%', avg: '#25392a' },
  'alarm-1202': { alt: '3D render: a glowing 1202 alarm display, close-up', focus: '50% 45%', avg: '#6f6b67' },
  overload: { alt: '3D render: a guidance computer buried under falling job blocks in a violet room', focus: '40% 60%', avg: '#654d5e' },
  'can-tower': { alt: '3D render: a pyramid of label-less blue cans on a checkerboard', focus: '50% 48%', avg: '#96938a' },
  'viking-chorus': { alt: '3D render: cartoon Vikings cheering under violet stage light', focus: '60% 45%', avg: '#221b21' },
  'viking-face': { alt: '3D render: a goofy Viking close-up', focus: '50% 55%', avg: '#7b6d5a' },
  'blue-tooth': { alt: '3D render: a glowing, literal blue tooth on navy', focus: '50% 52%', avg: '#375665' },
  moth: { alt: '3D render: the first computer bug, a moth in warm macro light', focus: '55% 40%', avg: '#3e2b1b' },
  logbook: { alt: '3D render: a 1947 logbook page with a moth taped in', focus: '60% 45%', avg: '#bba288' },
  globe: { alt: '3D render: a wireframe globe with glowing arcs in space', focus: '50% 48%', avg: '#121417' },
  'first-webcam': { alt: '3D render: a retro computer showing a coffee pot on screen', focus: '55% 50%', avg: '#898074' },
  arcade: { alt: '3D render: three arcade cabinets under neon strips', focus: '50% 50%', avg: '#3d2e39' },
}

const CATEGORY_FALLBACK: Readonly<Record<string, RenderName>> = {
  hackathon: 'overload',
  showcase: 'big-demo',
  workshop: 'first-webcam',
  community: 'globe',
}

const isRenderName = (value: string): value is RenderName => Object.hasOwn(RENDERS, value)

export const renderSrc = (name: RenderName, width: RenderWidth = 720): string =>
  publicPath(`img/renders/${width === 720 ? name : `${name}-${width}`}.webp`)

export const renderSrcSet = (name: RenderName): string => WIDTHS.map((w) => `${renderSrc(name, w)} ${w}w`).join(', ')

/**
 * Renders that also have a short silent loop in public/video, cut from the same caption-free
 * shot as the still (so the still works as its poster). See docs/research/brand-content.md (e2).
 */
const LOOPS: ReadonlySet<RenderName> = new Set<RenderName>([
  'mouse-sea',
  'big-demo',
  'overload',
  'globe',
  'first-webcam',
  'arcade',
])

export const hasLoop = (name: RenderName): boolean => LOOPS.has(name)

export const loopSrc = (name: RenderName, format: 'mp4' | 'webm'): string =>
  publicPath(`video/loop-${name}.${format}`)

/** A reel for a card that cycles: the given loop first, then every other loop once. A render with no loop stays a single still. */
export function loopReel(first: RenderName): readonly RenderName[] {
  if (!hasLoop(first)) return [first]
  return [first, ...[...LOOPS].filter((name) => name !== first)]
}

/** The render shown for an event with no image of its own. */
export function fallbackRender(category: string): RenderName {
  return CATEGORY_FALLBACK[category.trim().toLowerCase()] ?? 'can-tower'
}

/** The render behind an image URL like /img/renders/moth.webp, or null for any other image. */
export function renderFromUrl(url: string | null): RenderName | null {
  const match = url?.match(/\/img\/renders\/([a-z0-9-]+)\.webp$/)
  return match && isRenderName(match[1]) ? match[1] : null
}
