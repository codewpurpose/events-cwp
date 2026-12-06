import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { LineReveal } from '@/components/Motion'
import { phaseAtLeast, useIntroPhase } from '@/lib/intro'
import { EASE_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'

const LINES: readonly ReactNode[] = ['Build', <em key="em">something</em>, 'in 3 days']
/** The fold from one long line into stacked lines: slow in, slow out, like a camera move. */
const FOLD = { duration: 1.15, ease: [0.76, 0, 0.24, 1] } as const

/**
 * The home headline. On the first visit it flies in from the right as one long line, then folds
 * into three centred lines (motion's layout animation moves each line to its new place). After
 * that, or with the entrance skipped, the lines just slide up out of their masks.
 */
export function HeroHeadline({ id, className }: { readonly id: string; readonly className?: string }) {
  const phase = useIntroPhase()
  // Decided once: a visit that skipped the entrance never switches to it mid-page.
  const [playsEntrance] = useState(() => phase !== 'done')

  if (!playsEntrance) {
    return (
      <h1 id={id} className={className}>
        <LineReveal lines={LINES} />
      </h1>
    )
  }

  const isFlying = phaseAtLeast(phase, 'ribbon')
  const isStacked = phaseAtLeast(phase, 'settle')

  return (
    <h1
      id={id}
      className={cn(
        className,
        'flex shrink-0 items-center',
        isStacked ? 'flex-col' : 'flex-row gap-x-[0.28em] whitespace-nowrap',
      )}
    >
      {LINES.map((line, index) => (
        <motion.span
          // Lines are static and never reorder, so the index is a stable key.
          key={index}
          layout="position"
          className="block pb-[0.06em]"
          initial={{ x: '85vw', opacity: 0 }}
          animate={isFlying ? { x: 0, opacity: 1 } : { x: '85vw', opacity: 0 }}
          transition={{
            x: { duration: 1.2, ease: EASE_OUT, delay: index * 0.09 },
            opacity: { duration: 0.4, delay: index * 0.09 },
            layout: { ...FOLD, delay: index * 0.05 },
          }}
        >
          {line}
        </motion.span>
      ))}
    </h1>
  )
}
