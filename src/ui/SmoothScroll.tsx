import { useEffect } from 'react'
import { useLocation } from 'react-router'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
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

  // Each new page starts at the top, like a normal site. In-page #anchors still jump to their target.
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}
