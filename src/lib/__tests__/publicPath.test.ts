import { afterEach, expect, test, vi } from 'vitest'
import { publicPath, routeKey } from '../publicPath'

afterEach(() => vi.unstubAllEnvs())

test('keeps public files on the configured static export mount', () => {
  vi.stubEnv('CWP_BASE_PATH', '/events-cwp')
  expect(publicPath('/favicon.svg')).toBe('/events-cwp/favicon.svg')
  expect(publicPath('video/loop-globe.webm')).toBe('/events-cwp/video/loop-globe.webm')
})

test('serves the same files at the root without a Pages mount', () => {
  vi.stubEnv('CWP_BASE_PATH', '')
  expect(publicPath('img/renders/moth.webp')).toBe('/img/renders/moth.webp')
})

test('keeps the same route state with or without the export trailing slash', () => {
  expect(routeKey('/')).toBe('/')
  expect(routeKey('/events/')).toBe('/events')
  expect(routeKey('/events')).toBe('/events')
})
