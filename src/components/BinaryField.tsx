import { useEffect, useRef, type PointerEvent } from 'react'
import { cellBit, liveRipples, type Ripple } from '@/lib/binaryField'
import { cn } from '@/lib/utils'

const CELL = 22
/** The field ticks rather than glides, like a display refreshing. */
const TICK_MS = 140
const MAX_RIPPLES = 6

interface BinaryFieldProps {
  readonly className?: string
  /** Color of 1 cells. */
  readonly on?: string
  /** Color of 0 cells' digits. */
  readonly offDigit?: string
  /** Background and the digit drawn on 1 cells. */
  readonly ink?: string
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * A field of 0s and 1s: leaf-green blobs of 1s drift across dark 0s. Clicking sends a wave through it.
 * Decorative (aria-hidden). Draws a single still frame under reduced motion, and pauses when
 * scrolled out of view or when the tab is hidden.
 */
export function BinaryField({ className, on = '#b2ddb5', offDigit = 'rgba(178, 221, 181, 0.3)', ink = '#1e3c2c' }: BinaryFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ripplesRef = useRef<Ripple[]>([])
  const startRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    startRef.current = performance.now()
    const reduced = prefersReducedMotion()
    let timer: number | undefined
    let visible = true

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const { clientWidth: w, clientHeight: h } = canvas
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = ink
      ctx.fillRect(0, 0, w, h)
      ctx.font = `500 ${CELL * 0.5}px "Spline Sans Mono", ui-monospace, monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const t = reduced ? 2 : (performance.now() - startRef.current) / 1000
      ripplesRef.current = liveRipples(ripplesRef.current, t)
      const cols = Math.ceil(w / CELL)
      const rows = Math.ceil(h / CELL)
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * CELL
          const y = row * CELL
          const bit = cellBit(col, row, t, ripplesRef.current)
          if (bit === 1) {
            ctx.fillStyle = on
            ctx.fillRect(x, y, CELL, CELL)
            ctx.fillStyle = ink
          } else {
            ctx.fillStyle = offDigit
          }
          ctx.fillText(String(bit), x + CELL / 2, y + CELL / 2 + 1)
        }
      }
    }

    const schedule = () => {
      window.clearTimeout(timer)
      if (reduced || !visible || document.hidden) return
      timer = window.setTimeout(() => {
        draw()
        schedule()
      }, TICK_MS)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
      schedule()
    })
    observer.observe(canvas)
    const onVisibility = () => schedule()
    const resize = new ResizeObserver(() => draw())
    resize.observe(canvas)
    document.addEventListener('visibilitychange', onVisibility)
    draw()
    schedule()

    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [on, offDigit, ink])

  const sendWave = (event: PointerEvent<HTMLCanvasElement>) => {
    if (prefersReducedMotion()) return
    const rect = event.currentTarget.getBoundingClientRect()
    const ripple: Ripple = {
      col: (event.clientX - rect.left) / CELL,
      row: (event.clientY - rect.top) / CELL,
      t0: (performance.now() - startRef.current) / 1000,
    }
    ripplesRef.current = [...ripplesRef.current, ripple].slice(-MAX_RIPPLES)
  }

  return <canvas ref={canvasRef} aria-hidden="true" onPointerDown={sendWave} className={cn('block h-full w-full', className)} />
}
