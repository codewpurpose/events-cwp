import { describe, expect, it, test } from 'vitest'
import { RENDERS, fallbackRender, hasLoop, loopReel, loopSrc, renderFromUrl, renderSrc, renderSrcSet } from '../renders'

test('builds WebP paths for each exported width', () => {
  expect(renderSrc('overload')).toBe('/img/renders/overload.webp')
  expect(renderSrc('overload', 720)).toBe('/img/renders/overload.webp')
  expect(renderSrc('overload', 540)).toBe('/img/renders/overload-540.webp')
  expect(renderSrcSet('arcade')).toBe(
    '/img/renders/arcade-360.webp 360w, /img/renders/arcade-540.webp 540w, /img/renders/arcade.webp 720w, /img/renders/arcade-1080.webp 1080w',
  )
})

test('picks the fallback render for a category, ignoring case and spaces', () => {
  expect(fallbackRender('Hackathon')).toBe('overload')
  expect(fallbackRender(' workshop ')).toBe('first-webcam')
  expect(fallbackRender('Showcase')).toBe('big-demo')
  expect(fallbackRender('Workshop')).toBe('first-webcam')
  expect(fallbackRender('Community')).toBe('globe')
  expect(fallbackRender('Something new')).toBe('can-tower')
})

test('recognizes render paths so they can get a srcset', () => {
  expect(renderFromUrl('/img/renders/moth.webp')).toBe('moth')
  expect(renderFromUrl('https://events.example.org/img/renders/big-demo.webp')).toBe('big-demo')
  expect(renderFromUrl('/img/renders/not-a-render.webp')).toBeNull()
  expect(renderFromUrl('https://drive.google.com/thumbnail?id=abc&sz=w1600')).toBeNull()
  expect(renderFromUrl(null)).toBeNull()
})

test('every render has alt text, a focus point and a placeholder color', () => {
  for (const info of Object.values(RENDERS)) {
    expect(info.alt).toMatch(/^3D render: \S/)
    expect(info.focus).toMatch(/^\d+% \d+%$/)
    expect(info.avg).toMatch(/^#[0-9a-f]{6}$/)
  }
})

describe('render loops', () => {
  it('lists a loop only for renders that have a video cut', () => {
    expect(hasLoop('big-demo')).toBe(true)
    expect(hasLoop('can-tower')).toBe(false)
  })

  it('builds the loop video paths for both formats', () => {
    expect(loopSrc('globe', 'mp4')).toBe('/video/loop-globe.mp4')
    expect(loopSrc('globe', 'webm')).toBe('/video/loop-globe.webm')
  })
})

describe('loopReel', () => {
  it('starts with the given loop, then plays every other loop once', () => {
    const reel = loopReel('overload')
    expect(reel[0]).toBe('overload')
    expect(new Set(reel).size).toBe(reel.length)
    expect(reel.length).toBeGreaterThan(1)
    expect(reel.every(hasLoop)).toBe(true)
  })

  it('keeps a render with no loop as a single still', () => {
    expect(loopReel('can-tower')).toEqual(['can-tower'])
  })
})
