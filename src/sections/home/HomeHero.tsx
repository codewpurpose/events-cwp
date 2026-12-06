import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { BinaryField } from '@/components/BinaryField'
import { Magnetic, Rotate } from '@/components/Fx'
import { Parallax, Stagger, StaggerItem } from '@/components/Motion'
import { RenderMedia } from '@/components/RenderMedia'
import { HACKATHON_SUMMARY } from '@/lib/hackathon'
import { phaseAtLeast, useIntroPhase } from '@/lib/intro'
import { EASE_OUT } from '@/lib/motion'
import type { RenderName } from '@/lib/renders'
import { ROUTES } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { InterestButton } from '@/ui/InterestButton'
import { HeroHeadline } from './HeroHeadline'

interface HomeHeroProps {
  /** The hackathon's date once it is set; null shows "Date TBA". */
  readonly dateLine: string | null
}

interface CollageTile {
  readonly name: RenderName
  readonly className: string
  /** Parallax drift in px; tiles at different depths drift at different speeds. */
  readonly speed: number
}

/** Moving stills from CWP's 3D shorts, scattered over and around the headline. */
const COLLAGE: readonly CollageTile[] = [
  { name: 'big-demo', speed: -40, className: 'left-[52%] top-[29%] z-10 hidden w-[17%] aspect-[4/3] sm:block lg:w-[15%]' },
  { name: 'overload', speed: -90, className: 'left-[4%] bottom-[3%] w-[24%] aspect-[4/5] sm:bottom-auto sm:top-[54%] sm:left-[8%] sm:w-[14%] lg:left-[13%] lg:w-[11%]' },
  { name: 'arcade', speed: -70, className: 'right-[4%] bottom-[5%] w-[26%] aspect-[5/4] sm:bottom-auto sm:top-[58%] sm:right-[6%] sm:w-[16%] lg:right-[12%] lg:w-[12%]' },
  { name: 'globe', speed: 50, className: 'right-[14%] top-[5%] hidden w-[8%] aspect-square md:block lg:right-[22%] lg:w-[6%]' },
  { name: 'mouse-sea', speed: 60, className: 'left-[9%] top-[7%] hidden w-[9%] aspect-[4/3] md:block lg:left-[14%] lg:w-[7%]' },
  { name: 'first-webcam', speed: -50, className: 'left-[3%] bottom-[10%] hidden w-[7%] aspect-[4/5] lg:block' },
]

const TILE_SHADOW = 'shadow-[0_14px_34px_-14px_rgb(21_18_12/0.5)]'
const BUILD_IDEAS = ['a game', 'a website', 'a bot', 'an animation', 'a tool', 'a story'] as const

/** The front page opener: a huge centred title with moving stills collaged over it, then the essentials. */
export function HomeHero({ dateLine }: HomeHeroProps) {
  const phase = useIntroPhase()
  const [playsEntrance] = useState(() => phase !== 'done')
  // During the first-visit entrance, everything but the headline waits for the fold.
  const isHeld = !phaseAtLeast(phase, 'settle')
  const tileFrom = playsEntrance ? 'depth' : 'pop'
  const tileDelay = playsEntrance ? 0.35 : 0.5
  return (
    <section aria-labelledby="home-title" className="pb-12 md:pb-16">
      <div className="relative mx-auto flex min-h-[25rem] max-w-[96rem] items-start justify-center overflow-hidden px-3 pt-8 sm:min-h-[31rem] sm:items-center sm:pt-0 lg:min-h-[40rem]">
        <HeroHeadline id="home-title" className="cb-title relative text-center text-[clamp(3.4rem,12.5vw,12.5rem)]" />
        {COLLAGE.map((tile, index) => (
          <Parallax
            key={tile.name}
            speed={tile.speed}
            delay={tileDelay + index * 0.08}
            isHeld={isHeld}
            from={tileFrom}
            className={cn('cb-photo absolute overflow-hidden rounded-[3px]', TILE_SHADOW, tile.className)}
          >
            <RenderMedia name={tile.name} sizes="(min-width: 1024px) 20vw, 34vw" decorative priority={tile.name === 'big-demo'} className="h-full w-full" />
          </Parallax>
        ))}
        <Parallax speed={-50} delay={tileDelay + 0.5} isHeld={isHeld} from={tileFrom} className="absolute right-[5%] bottom-[6%] hidden h-24 w-28 overflow-hidden rounded-[3px] lg:block">
          <BinaryField />
        </Parallax>
      </div>

      <motion.div
        className="cb-wrap flex flex-col items-center text-center"
        initial={false}
        animate={isHeld ? { opacity: 0, y: 28 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: isHeld ? 0 : 0.75 }}
      >
        <p className="cb-serif mt-2 flex flex-wrap items-baseline justify-center gap-x-2 text-[clamp(1.35rem,2.4vw,1.9rem)]">
          Make
          <Rotate words={BUILD_IDEAS} className="inline-flex rounded-md bg-leaf-wash px-2 text-forest" />
          your way.
        </p>
        <p className="cb-serif mt-3 max-w-2xl text-[clamp(1.05rem,1.6vw,1.3rem)] text-soft">{HACKATHON_SUMMARY}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <InterestButton />
          <Magnetic>
            <Link to={ROUTES.hackathon} className="cb-pill cb-pill-leaf" data-cursor-label="Hackathon">
              See the hackathon <span aria-hidden="true">→</span>
            </Link>
          </Magnetic>
          <Magnetic>
            <Link to={ROUTES.events} className="cb-pill cb-pill-line" data-cursor-label="Events">
              Upcoming events
            </Link>
          </Magnetic>
        </div>
        <Stagger as="ul" label="At a glance" delay={0.9} className="mt-5 flex flex-wrap justify-center gap-1.5">
          {[dateLine ?? 'Date TBA', 'Ages 13+', 'Teams of up to 3', 'Any language'].map((fact) => (
            <StaggerItem as="li" key={fact} className="cb-chip">
              {fact}
            </StaggerItem>
          ))}
        </Stagger>
        <div aria-hidden="true" className="cb-cue mt-10" />
      </motion.div>
    </section>
  )
}
