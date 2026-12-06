import type { ReactNode } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { phaseAtLeast, useIntroPhase } from '@/lib/intro'
import { EASE_OUT } from '@/lib/motion'

const CURTAIN_COLORS = ['bg-forest', 'bg-moss', 'bg-night'] as const

/**
 * On every page change, three green panels sweep up off the screen in turn while the new page
 * rises in under them. Keyed by path, so it replays per page. Decorative; motion's reduced-motion
 * setting (see Layout) skips the movement.
 */
export function PageCurtain({ pathKey }: { readonly pathKey: string }) {
  return (
    <div key={pathKey} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65]">
      {CURTAIN_COLORS.map((color, index) => (
        <motion.div
          key={color}
          className={`absolute inset-0 origin-top ${color}`}
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.75, ease: EASE_OUT, delay: 0.08 * (CURTAIN_COLORS.length - 1 - index) }}
        />
      ))}
    </div>
  )
}

/** The page content fades and lifts in after the curtain, or after the first-visit loader. */
export function PageEnter({ pathKey, children }: { readonly pathKey: string; readonly children: ReactNode }) {
  const isReady = phaseAtLeast(useIntroPhase(), 'wipe')
  return (
    <motion.div
      key={pathKey}
      initial={{ opacity: 0, y: 24 }}
      animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }}
    >
      {children}
    </motion.div>
  )
}

/** A thin leaf-green bar across the top that fills as you scroll down the page. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-forest"
      style={{ scaleX }}
    />
  )
}
