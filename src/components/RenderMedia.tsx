import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { RenderImage } from '@/components/RenderImage'
import { prefersReducedMotion } from '@/lib/motion'
import { RENDERS, hasLoop, loopSrc, renderSrc, type RenderName } from '@/lib/renders'
import { useIsStaticRender } from '@/lib/staticRender'
import { cn } from '@/lib/utils'

interface RenderMediaProps {
  readonly name: RenderName
  /** The `sizes` attribute for the still. */
  readonly sizes: string
  readonly className?: string
  readonly priority?: boolean
  readonly decorative?: boolean
}

/** Save-Data or reduced motion: keep the still and skip the video download. */
function shouldStayStill(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return prefersReducedMotion() || connection?.saveData === true
}

/**
 * A render that moves: the silent loop cut from the same shot, playing only while it is on
 * screen, with the still as its poster. Renders without a loop, Save-Data and reduced motion
 * all get the plain still. The still version of the page shows only the poster.
 */
export function RenderMedia({ name, sizes, className, priority = false, decorative = false }: RenderMediaProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const isStatic = useIsStaticRender()
  const [isStill] = useState(() => !hasLoop(name) || (!isStatic && shouldStayStill()))

  useEffect(() => {
    const video = ref.current
    if (isStatic || !video || typeof IntersectionObserver !== 'function') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          video.play().catch(() => undefined) // Autoplay refused: the poster stays, which is fine.
        } else {
          video.pause()
        }
      },
      { rootMargin: '120px' },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [isStatic])

  if (isStill) {
    return <RenderImage name={name} sizes={sizes} className={className} priority={priority} decorative={decorative} />
  }

  const info = RENDERS[name]
  const style: CSSProperties = { objectPosition: info.focus, backgroundColor: info.avg }
  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload={isStatic ? 'none' : priority ? 'auto' : 'metadata'}
      poster={renderSrc(name, 540)}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : info.alt}
      width={540}
      height={960}
      className={cn('object-cover', className)}
      style={style}
    >
      {!isStatic && (
        <>
          <source src={loopSrc(name, 'webm')} type="video/webm" />
          <source src={loopSrc(name, 'mp4')} type="video/mp4" />
        </>
      )}
    </video>
  )
}
