import type { CSSProperties, ReactNode } from 'react'
import BlurText from '@/components/bits/BlurText'
import CountUp from '@/components/bits/CountUp'
import DecryptedText from '@/components/bits/DecryptedText'
import GlareHover from '@/components/bits/GlareHover'
import Magnet from '@/components/bits/Magnet'
import RotatingText from '@/components/bits/RotatingText'
import ShinyText from '@/components/bits/ShinyText'
import SplitText from '@/components/bits/SplitText'
import SpotlightCard from '@/components/bits/SpotlightCard'
import StarBorder from '@/components/bits/StarBorder'
import { useIsStaticRender } from '@/lib/staticRender'

/*
 * React Bits effects, set up once in CWP colours and timings so every page uses them the same way.
 * Each effect keeps its text in the DOM for screen readers and settles to plain text under
 * reduced motion. In the still version of the page the text effects are just their text.
 */

/** Buttons lean toward the pointer a little before you reach them. */
export function Magnetic({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <Magnet padding={60} magnetStrength={3} maxOffset={14} wrapperClassName={className}>
      {children}
    </Magnet>
  )
}

/** Small mono labels scramble through 0s and 1s, then settle, when they scroll into view. */
export function DecodeLabel({ text, className }: { readonly text: string; readonly className?: string }) {
  if (useIsStaticRender()) return <span className={className}>{text}</span>
  return (
    <DecryptedText
      text={text}
      animateOn="view"
      sequential
      speed={35}
      revealDirection="start"
      characters="01"
      parentClassName={className}
      encryptedClassName="text-leaf"
    />
  )
}

/** A soft light sweeps across the text now and then. */
export function Shine({ text, className, dark = false }: { readonly text: string; readonly className?: string; readonly dark?: boolean }) {
  if (useIsStaticRender()) return <span className={className}>{text}</span>
  return (
    <ShinyText
      text={text}
      color={dark ? '#b2ddb5' : '#397554'}
      shineColor={dark ? '#fffbf5' : '#b2ddb5'}
      speed={2.6}
      delay={1.2}
      className={className}
    />
  )
}

/** A number counts up from zero the first time it is seen. */
export function Count({ to, suffix = '', className }: { readonly to: number; readonly suffix?: string; readonly className?: string }) {
  if (useIsStaticRender()) return <span className={className}>{`${to}${suffix}`}</span>
  return <CountUp to={to} suffix={suffix} duration={1.6} className={className} />
}

/** A short word swaps for the next one every few seconds. */
export function Rotate({ words, className }: { readonly words: readonly string[]; readonly className?: string }) {
  if (useIsStaticRender()) return <span className={className}>{words[0]}</span>
  return (
    <RotatingText
      texts={[...words]}
      rotationInterval={2200}
      staggerDuration={0.02}
      staggerFrom="last"
      mainClassName={className}
      splitLevelClassName="overflow-hidden pb-[0.08em]"
      transition={{ type: 'spring', damping: 26, stiffness: 320 }}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '-110%' }}
    />
  )
}

type HeadingTag = 'h2' | 'h3' | 'p'

/** Section headings rise in letter by letter. */
export function RiseText({
  text,
  className,
  tag = 'h2',
  id,
}: {
  readonly text: string
  readonly className?: string
  readonly tag?: HeadingTag
  readonly id?: string
}) {
  const Tag = tag
  const isStatic = useIsStaticRender()
  return (
    <Tag id={id} className={className}>
      {isStatic ? text : <SplitText text={text} tag="span" splitType="words, chars" delay={18} duration={0.9} textAlign="inherit" rootMargin="-40px" />}
    </Tag>
  )
}

/** Words drift in from a blur, one after another. For sentences rather than titles. */
export function BlurIn({ text, className }: { readonly text: string; readonly className?: string }) {
  if (useIsStaticRender()) return <span className={className}>{text}</span>
  return <BlurText text={text} animateBy="words" direction="bottom" delay={60} stepDuration={0.4} blur={8} distance={24} className={className} />
}

/** A light streak crosses the surface on hover. Fills its parent. */
export function Glare({ children, className, dark = false }: { readonly children: ReactNode; readonly className?: string; readonly dark?: boolean }) {
  return (
    <GlareHover
      width="100%"
      height="100%"
      borderRadius="inherit"
      glareColor={dark ? '#b2ddb5' : '#fffbf5'}
      glareOpacity={dark ? 0.35 : 0.55}
      glareSize={45}
      className={`!block border-0 ${className ?? ''}`}
    >
      {children}
    </GlareHover>
  )
}

/** A card with a soft green light that follows the pointer. */
export function Spot({ children, className, style }: { readonly children: ReactNode; readonly className?: string; readonly style?: CSSProperties }) {
  return (
    <SpotlightCard theme="light" spotlightColor="rgba(57, 117, 84, 0.22)" spotlightSize={280} borderGlow={0.5} className={className} style={style}>
      {children}
    </SpotlightCard>
  )
}



/** A glowing star runs round the edge of the main call to action. */
export function StarButton({ href, children, className }: { readonly href: string; readonly children: ReactNode; readonly className?: string }) {
  return (
    <StarBorder
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      theme="dark"
      color="#b2ddb5"
      trailColor="#397554"
      radius={999}
      thickness={1.5}
      duration={4}
      backgroundColor="#b2ddb5"
      textColor="#1e3c2c"
      borderColor="rgba(178, 221, 181, 0.5)"
      className={className}
    >
      {children}
    </StarBorder>
  )
}
