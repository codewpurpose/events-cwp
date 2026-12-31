import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'
import { SkipLink } from './SkipLink'

/** The still version of Layout, built into the HTML: the same frame without the intro or any motion. */
export function StaticLayout({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <div className="sticky top-0 z-40">
        <Header />
      </div>
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </>
  )
}
