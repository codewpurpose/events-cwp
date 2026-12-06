import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { DecodeLabel } from '@/components/Fx'
import { Badge } from '@/components/FxLoop'
import { Parallax, Stagger, StaggerItem } from '@/components/Motion'
import { RenderMedia } from '@/components/RenderMedia'
import { EASE_OUT } from '@/lib/motion'
import type { RenderName } from '@/lib/renders'
import { cn } from '@/lib/utils'
import { PhotoTile } from './PhotoTile'

interface PageHeroProps {
  /** Small label above the title, e.g. "02 / Hackathon". */
  readonly label: string
  readonly title: ReactNode
  readonly description?: string
  /** Short facts shown as chips under the description. */
  readonly meta?: readonly string[]
  /** Buttons under the description. */
  readonly children?: ReactNode
  readonly image?: RenderName
  readonly imageLabel?: string
  /** A second render, pinned on the other side of the title on wide screens. */
  readonly accent?: RenderName
}

const TILE_SHADOW = 'shadow-[0_14px_34px_-14px_rgb(21_18_12/0.5)]'
const BADGE_TEXT = 'CWP EVENTS • FREE • ONLINE • AGES 13+ • '

/** Top of every inner page: a huge centred title with moving renders pinned beside it, then the intro. */
export function PageHero({ label, title, description, meta, children, image, imageLabel, accent }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden pt-10 pb-10 md:pt-14 md:pb-14">
      {image && (
        <Parallax speed={-70} delay={0.45} className={cn('cb-photo absolute top-12 left-[4%] hidden w-[15%] aspect-[4/5] overflow-hidden rounded-[3px] lg:block xl:left-[8%]', TILE_SHADOW)}>
          <RenderMedia name={image} sizes="15vw" priority decorative className="h-full w-full" />
        </Parallax>
      )}
      {accent && (
        <Parallax speed={50} delay={0.6} className={cn('cb-photo absolute top-36 right-[5%] hidden w-[11%] aspect-square overflow-hidden rounded-[3px] lg:block xl:right-[9%]', TILE_SHADOW)}>
          <RenderMedia name={accent} sizes="11vw" decorative className="h-full w-full" />
        </Parallax>
      )}
      <Badge text={BADGE_TEXT} size={112} className="absolute right-[7%] bottom-6 hidden text-ink lg:block xl:right-[12%]" />

      <div className="cb-wrap relative flex flex-col items-center text-center">
        <p className="cb-label text-fern">
          <DecodeLabel text={label} />
        </p>
        <motion.h1
          className="cb-title mt-4 max-w-4xl text-[clamp(2.9rem,8vw,7rem)]"
          initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.3 }}
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            className="cb-serif mt-5 max-w-2xl text-[clamp(1.1rem,1.8vw,1.35rem)] text-soft"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.5 }}
          >
            {description}
          </motion.p>
        )}
        {children && (
          <motion.div
            className="mt-6 flex flex-wrap justify-center gap-2"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.65 }}
          >
            {children}
          </motion.div>
        )}
        {meta && (
          <Stagger as="ul" label="At a glance" delay={0.75} className="mt-5 flex flex-wrap justify-center gap-1.5">
            {meta.map((line) => (
              <StaggerItem as="li" key={line} className="cb-chip">
                {line}
              </StaggerItem>
            ))}
          </Stagger>
        )}
        {image && (
          <PhotoTile
            render={image}
            label={imageLabel ?? image.replace('-', ' ')}
            sizes="100vw"
            className="mt-8 w-full max-w-md lg:hidden"
            imageClassName="aspect-[4/3] flex-none"
          />
        )}
        <div aria-hidden="true" className="cb-cue mt-10 hidden lg:block" />
      </div>
    </section>
  )
}

interface PageSectionProps {
  readonly children: ReactNode
  readonly className?: string
  readonly id?: string
  readonly labelledBy?: string
}

/** A content band inside the page column. */
export function PageSection({ children, className = '', id, labelledBy }: PageSectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('py-10 md:py-14', className)}>
      <div className="cb-wrap">{children}</div>
    </section>
  )
}

/** Section heading: a small label that decodes from 0s and 1s, then a Fraunces title that rises in. */
export function SectionTitle({ id, label, children }: { readonly id?: string; readonly label?: string; readonly children: ReactNode }) {
  return (
    <div>
      {label && (
        <p className="cb-label mb-3 text-fern">
          <DecodeLabel text={label} />
        </p>
      )}
      <motion.h2
        id={id}
        className="cb-display text-[clamp(2rem,3.6vw,3rem)]"
        initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        {children}
      </motion.h2>
    </div>
  )
}
