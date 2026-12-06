'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'

// Preserve the existing browser-driven first paint: the entrance, device preferences,
// local event times, Canvas effects and Lenis all use visitor state at mount, not build time.
const Layout = dynamic(() => import('@/ui/Layout').then((module) => module.Layout), { ssr: false })

export function EventsFrame({ children }: { readonly children: ReactNode }) {
  return <Layout>{children}</Layout>
}
