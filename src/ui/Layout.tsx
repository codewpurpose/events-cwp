import { lazy, Suspense, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { routeKey } from '@/lib/publicPath'
import { MotionConfig, motion } from 'motion/react'
import { IntroContext, phaseAtLeast } from '@/lib/intro'
import { EASE_OUT } from '@/lib/motion'
import { useIntroTimeline } from '@/lib/useIntroTimeline'
import { CursorEffects } from './Cursor'
import { Footer } from './Footer'
import { Header } from './Header'
import { PageCurtain, PageEnter, ScrollProgress } from './PageMotion'
import { SmoothScroll } from './SmoothScroll'

// First visits only, so it loads on its own instead of riding in every page's main bundle.
const IntroScreen = lazy(() => import('./Intro').then(
  (module) => ({ default: module.IntroScreen }),
  () => ({ default: () => null }),
))

/** Shared frame for every page: skip link, header, the page itself, footer, and the site-wide motion. */
export function Layout({ children }: { readonly children: ReactNode }) {
  const pathname = routeKey(usePathname())
  const phase = useIntroTimeline()
  const isHeaderIn = phaseAtLeast(phase, 'settle')
  return (
    <IntroContext value={phase}>
    <MotionConfig reducedMotion="user">
      {phase !== 'done' && (
        <Suspense fallback={<div aria-hidden="true" className="fixed inset-0 z-[90] bg-night" />}>
          <IntroScreen phase={phase} />
        </Suspense>
      )}
      <SmoothScroll />
      <ScrollProgress />
      <PageCurtain pathKey={pathname} />
      <CursorEffects>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-leaf focus:px-4 focus:py-3 focus:text-sm focus:text-ink"
        >
          Skip to main content
        </a>
        <motion.div
          initial={false}
          // Opacity only: a transform here would trap the header's fixed menu overlay inside this box.
          animate={{ opacity: isHeaderIn ? 1 : 0 }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: isHeaderIn && phase !== 'done' ? 0.5 : 0 }}
          className="sticky top-0 z-40"
        >
          <Header />
        </motion.div>
        <main id="main" tabIndex={-1} className="outline-none">
          <Suspense fallback={<div className="min-h-svh" />}>
            <PageEnter pathKey={pathname}>
              {children}
            </PageEnter>
          </Suspense>
        </main>
        <Footer />
      </CursorEffects>
    </MotionConfig>
    </IntroContext>
  )
}
