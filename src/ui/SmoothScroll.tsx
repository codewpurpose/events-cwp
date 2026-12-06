import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { prefersReducedMotion } from '@/lib/motion'

let lenis: Lenis | null = null

/**
 * Eased wheel scrolling for the whole page (Lenis). It moves the real window scroll, so
 * scroll-linked effects keep working. Off under reduced motion; touch devices keep native scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const instance = new Lenis({ lerp: 0.09, anchors: { offset: -80 }, autoRaf: true })
    lenis = instance
    return () => {
      instance.destroy()
      lenis = null
    }
  }, [])

  const pathname = usePathname()
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (!hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
      else window.scrollTo({ top: 0, behavior: 'instant' })
      return undefined
    }

    // A direct Pages URL can include an event link whose target appears after CSV loads.
    let id = hash
    try {
      id = decodeURIComponent(hash)
    } catch {
      // A malformed fragment cannot prevent rendering the rest of the page.
    }
    let frame = 0
    const deadline = performance.now() + 11_000
    const onFrame = () => {
      if (window.location.hash.slice(1) !== hash) return
      const target = document.getElementById(id)
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -80, immediate: true, force: true })
        else target.scrollIntoView({ block: 'start', behavior: 'instant' })
      } else if (performance.now() < deadline) {
        frame = window.requestAnimationFrame(onFrame)
      }
    }
    frame = window.requestAnimationFrame(onFrame)
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  return null
}
