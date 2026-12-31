import { useRef, type ReactNode } from 'react'
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import { useIsStaticRender } from '@/lib/staticRender'
import { cn } from '@/lib/utils'

interface ParallaxProps {
  readonly children: ReactNode
  readonly className?: string
  /** Pixels the element drifts over its trip through the viewport; negative drifts up faster. */
  readonly speed?: number
  /** Seconds before it pops in on load. */
  readonly delay?: number
  /** Keeps it hidden until false, e.g. while the first-visit entrance is still running. */
  readonly isHeld?: boolean
  /** 'depth' swoops it in big and blurred, as if flying in past the camera. */
  readonly from?: 'pop' | 'depth'
}

const PARALLAX_FROM = {
  pop: { opacity: 0, scale: 0.86, filter: 'blur(0px)' },
  depth: { opacity: 0, scale: 1.9, filter: 'blur(14px)' },
} as const
const PARALLAX_SHOWN = { opacity: 1, scale: 1, filter: 'blur(0px)' } as const

/**
 * Drifts its child against the scroll for depth, and brings it in (pop or fly-in from depth) the
 * first time it is seen. Motion's reduced-motion setting turns both off.
 */
export function Parallax({ children, className, speed = -60, delay = 0, isHeld = false, from = 'pop' }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '0px 0px -5% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const raw = useTransform(scrollYProgress, [0, 1], [-speed, speed])
  const y = useSpring(raw, { stiffness: 120, damping: 24, mass: 0.4 })
  const isStatic = useIsStaticRender()
  const isShown = isStatic || (isInView && !isHeld)
  return (
    <motion.div
      ref={ref}
      className={className}
      style={isStatic ? undefined : { y }}
      initial={isStatic ? false : PARALLAX_FROM[from]}
      animate={isShown ? PARALLAX_SHOWN : PARALLAX_FROM[from]}
      transition={{ duration: from === 'depth' ? 1.4 : 1.1, ease: EASE_OUT, delay: isShown ? delay : 0 }}
    >
      {children}
    </motion.div>
  )
}

interface LineRevealProps {
  readonly lines: readonly ReactNode[]
  readonly className?: string
  /** Seconds before the first line moves. */
  readonly delay?: number
}

/** Each line slides up out of its own mask, one after another. Use inside a heading. */
export function LineReveal({ lines, className, delay = 0.35 }: LineRevealProps) {
  return (
    <>
      {lines.map((line, index) => (
        // Lines are static and never reorder, so the index is a stable key.
        <span key={index} className={cn('block overflow-hidden pb-[0.06em]', className)}>
          <motion.span
            className="block"
            initial={{ y: '105%', rotate: 2 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: delay + index * 0.12 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </>
  )
}

interface StaggerProps {
  readonly children: ReactNode
  readonly className?: string
  readonly as?: 'ul' | 'div'
  readonly delay?: number
  readonly label?: string
}

/** A list whose items rise in one after another when the list scrolls into view. */
export function Stagger({ children, className, as = 'div', delay = 0, label }: StaggerProps) {
  const Tag = as === 'ul' ? motion.ul : motion.div
  return (
    <Tag
      aria-label={label}
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ staggerChildren: 0.07, delayChildren: delay }}
    >
      {children}
    </Tag>
  )
}

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE_OUT } },
}

export function StaggerItem({ children, className, as = 'div' }: { readonly children: ReactNode; readonly className?: string; readonly as?: 'li' | 'div' }) {
  const Tag = as === 'li' ? motion.li : motion.div
  return (
    <Tag className={className} variants={ITEM_VARIANTS}>
      {children}
    </Tag>
  )
}
