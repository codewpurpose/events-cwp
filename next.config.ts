import type { NextConfig } from 'next'

const basePath = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')
const prefix = basePath ? `/${basePath}` : ''

const nextConfig: NextConfig = {
  output: 'export',
  basePath: prefix,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: {
    CWP_BASE_PATH: prefix,
    // Keep existing local/CI keys working while moving to Next's public environment convention.
    CWP_EVENTS_CSV_URL: process.env.NEXT_PUBLIC_EVENTS_CSV_URL ?? process.env.VITE_EVENTS_CSV_URL ?? '',
    CWP_INTEREST_FORM_URL: process.env.NEXT_PUBLIC_INTEREST_FORM_URL ?? process.env.VITE_INTEREST_FORM_URL ?? '',
    CWP_DISCORD_INVITE: process.env.NEXT_PUBLIC_DISCORD_INVITE ?? process.env.VITE_DISCORD_INVITE ?? '',
    CWP_REGISTRATION_URL: process.env.NEXT_PUBLIC_REGISTRATION_URL ?? '',
  },
  turbopack: {
    rules: {
      '*.csv': { type: 'raw' },
    },
  },
}

export default nextConfig
