import { Glare } from '@/components/Fx'
import { RenderMedia } from '@/components/RenderMedia'
import type { RenderName } from '@/lib/renders'
import { cn } from '@/lib/utils'

interface PhotoTileProps {
  readonly render: RenderName
  /** Caption under the image. */
  readonly label: string
  readonly index?: number
  readonly sizes: string
  /** Tailwind classes for the caption strip's colors. */
  readonly tagClassName?: string
  readonly className?: string
  readonly imageClassName?: string
  readonly priority?: boolean
}

/**
 * A render from CWP's 3D shorts in a rounded panel, with a caption strip underneath. It plays
 * its silent loop when one exists, and a light streak crosses it on hover.
 */
export function PhotoTile({ render, label, index, sizes, tagClassName = 'bg-night text-cream', className, imageClassName, priority }: PhotoTileProps) {
  return (
    <figure className={cn('cb-photo cb-panel flex flex-col', className)}>
      <div className={cn('min-h-0 flex-1 overflow-hidden', imageClassName)}>
        <Glare>
          <RenderMedia name={render} sizes={sizes} priority={priority} className="h-full w-full" />
        </Glare>
      </div>
      <figcaption className={cn('cb-tag', tagClassName)}>
        {index !== undefined && <span className="font-mono text-xs opacity-60">{String(index).padStart(2, '0')}</span>}
        <span>{label}</span>
      </figcaption>
    </figure>
  )
}
