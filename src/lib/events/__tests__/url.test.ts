import { describe, expect, test } from 'vitest'
import { normalizeImageUrl, safeUrl } from '../url'

describe('safeUrl', () => {
  test.each([
    ['https://discord.gg/afeacFvkwd', 'https://discord.gg/afeacFvkwd'],
    ['  http://example.com/a?b=c  ', 'http://example.com/a?b=c'],
    ['discord.gg/afeacFvkwd', 'https://discord.gg/afeacFvkwd'],
    ['www.example.com', 'https://www.example.com/'],
    ['mailto:hello@example.com', 'mailto:hello@example.com'],
    ['/images/hackathon.jpg', '/images/hackathon.jpg'],
    ['#hackathon', '#hackathon'],
  ])('keeps %j', (input, expected) => {
    expect(safeUrl(input)).toBe(expected)
  })

  test.each(['', '   ', 'javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,hi', 'not a url', '//evil.example.com'])(
    'drops %j',
    (input) => {
      expect(safeUrl(input)).toBeNull()
    },
  )
})

describe('normalizeImageUrl', () => {
  test.each([
    'https://drive.google.com/file/d/FILE_id-1/view?usp=sharing',
    'https://drive.google.com/open?id=FILE_id-1',
    'https://drive.google.com/uc?export=view&id=FILE_id-1',
  ])('turns the Google Drive link %j into an embeddable image', (input) => {
    expect(normalizeImageUrl(input)).toBe('https://drive.google.com/thumbnail?id=FILE_id-1&sz=w1600')
  })

  test('leaves other image links alone', () => {
    expect(normalizeImageUrl('https://example.com/cover.png')).toBe('https://example.com/cover.png')
  })

  test('drops unsafe image links', () => {
    expect(normalizeImageUrl('javascript:alert(1)')).toBeNull()
  })
})
