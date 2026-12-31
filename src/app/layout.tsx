import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import 'lenis/dist/lenis.css'
import '@fontsource-variable/archivo/wght.css'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource/spline-sans-mono/400.css'
import '@fontsource/spline-sans-mono/500.css'
import '@/styles/index.css'
import { publicPath } from '@/lib/publicPath'
import { EventsFrame } from './EventsFrame'

// oxlint-disable-next-line react/only-export-components -- Next App Router requires this export in the layout.
export const metadata: Metadata = {
  title: { default: 'CWP Events · CodeWithPurpose', template: '%s · CWP Events' },
  description: 'Free coding events, including our first hackathon, for students learning to code, run by CodeWithPurpose.',
  icons: { icon: { url: publicPath('favicon.svg'), type: 'image/svg+xml' } },
}

// oxlint-disable-next-line react/only-export-components -- Next App Router requires this export in the layout.
export const viewport: Viewport = { themeColor: '#f4f3eb', colorScheme: 'light' }

/** "Now" for the still version of each page. */
const BUILT_AT = Date.now()

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <EventsFrame builtAt={BUILT_AT}>{children}</EventsFrame>
      </body>
    </html>
  )
}
