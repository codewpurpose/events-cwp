import { useEffect, useRef, type ElementType, type ReactNode } from 'react'
import { useIsStaticRender } from '@/lib/staticRender'
import { cn } from '@/lib/utils'

interface RevealProps {
  readonly children: ReactNode
  readonly className?: string
  /** Element to render; defaults to a div. */
  readonly as?: ElementType
  /** Seconds to wait before fading in, for staggering siblings. */
  readonly delay?: number
}

/**
 * Fades its children up the first time they scroll into view. Without IntersectionObserver, or
 * with reduced motion (handled in CSS), the content simply shows.
 */
export function Reveal({ children, className, as: Tag = 'div', delay = 0 }: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const isStatic = useIsStaticRender()

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (typeof IntersectionObserver !== 'function') {
      node.classList.add('is-in')
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        node.classList.add('is-in')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={cn('cb-reveal', isStatic && 'is-in', className)} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </Tag>
  )
}
