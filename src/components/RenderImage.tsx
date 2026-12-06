import type { CSSProperties } from 'react'
import { RENDERS, renderSrc, renderSrcSet, type RenderName } from '@/lib/renders'
import { cn } from '@/lib/utils'

interface RenderImageProps {
  readonly name: RenderName
  /** The `sizes` attribute: how wide the image is drawn at each breakpoint. */
  readonly sizes: string
  readonly className?: string
  /** Load right away (only for the first visible image). */
  readonly priority?: boolean
  /** Hide from screen readers when the image is decoration next to its own caption. */
  readonly decorative?: boolean
}

/** A 9:16 render from CWP's 3D shorts, served responsively as WebP. */
export function RenderImage({ name, sizes, className, priority = false, decorative = false }: RenderImageProps) {
  const info = RENDERS[name]
  const style: CSSProperties = { objectPosition: info.focus, backgroundColor: info.avg }
  return (
    <img
      src={renderSrc(name)}
      srcSet={renderSrcSet(name)}
      sizes={sizes}
      width={1080}
      height={1920}
      alt={decorative ? '' : info.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={cn('object-cover', className)}
      style={style}
    />
  )
}
