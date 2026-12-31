import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { RenderMedia } from '@/components/RenderMedia'
import { EASE_OUT, prefersReducedMotion } from '@/lib/motion'
import type { RenderName } from '@/lib/renders'
import { useIsStaticRender } from '@/lib/staticRender'
import { cn } from '@/lib/utils'

/** How long each video holds before the next one fades in, in ms. */
const HOLD_MS = 3800

interface RenderReelProps {
  readonly names: readonly RenderName[]
  readonly sizes: string
  readonly className?: string
}

/**
 * Several render loops in one frame: each plays for a few seconds, then the next fades in over it,
 * with a row of little bars showing which one is up. Only cycles while on screen, and not at all
 * under reduced motion (the first one just stays). Only the showing video is mounted, so only one
 * downloads and plays at a time.
 */
export function RenderReel({ names, sizes, className }: RenderReelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { margin: '120px' })
  const [index, setIndex] = useState(0)
  const isStatic = useIsStaticRender()
  const [canCycle] = useState(() => !isStatic && names.length > 1 && !prefersReducedMotion())

  useEffect(() => {
    if (!canCycle || !isInView) return undefined
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % names.length), HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [canCycle, isInView, index, names.length])

  const name = names[index] ?? names[0]
  if (!name) return null

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={name}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.25 } }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <RenderMedia name={name} sizes={sizes} decorative={index > 0} className="h-full w-full" />
        </motion.div>
      </AnimatePresence>
      {canCycle && (
        <div aria-hidden="true" className="absolute inset-x-3 bottom-3 z-10 flex gap-1">
          {names.map((item, position) => (
            <span key={item} className="h-[3px] flex-1 overflow-hidden rounded-full bg-cream/35">
              {position === index && (
                <motion.span
                  key={`${item}-${index}`}
                  className="block h-full origin-left bg-cream"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isInView ? 1 : 0 }}
                  transition={{ duration: HOLD_MS / 1000, ease: 'linear' }}
                />
              )}
              {position < index && <span className="block h-full bg-cream" />}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
