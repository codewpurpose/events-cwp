import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { INTRO_TIMING, phaseAtLeast, signalIntroStarted, type IntroPhase } from '@/lib/intro'
import { EASE_OUT } from '@/lib/motion'
import { CwpMark } from './icons'
import { startIntroScene } from './intro/scene'

/** Slow start, quick middle, slow finish: reads like something actually loading. */
const COUNT_EASE = [0.65, 0, 0.35, 1] as const
const WIPE = { duration: 1.05, ease: [0.76, 0, 0.24, 1] } as const
/** The film's frame, as a slanted edge: fully covering, then swept off past the left side. */
const CLIP_SHOWN = 'polygon(0% 0%, 130% 0%, 115% 100%, 0% 100%)'
const CLIP_GONE = 'polygon(0% 0%, -15% 0%, -30% 100%, 0% 100%)'

/** A big serif number that counts from 0 to 100 over the loader's time. */
function Counter({ className }: { readonly className?: string }) {
  const count = useMotionValue(0)
  const shown = useTransform(count, (value) => String(Math.round(value)))
  useEffect(() => {
    const controls = animate(count, 100, { duration: INTRO_TIMING.loading / 1000, ease: COUNT_EASE })
    return () => controls.stop()
  }, [count])
  return <motion.span className={`cb-display block leading-[0.8] tabular-nums ${className ?? ''}`}>{shown}</motion.span>
}

/** The 3D film on a full-screen canvas. Calls onFail if the browser has no WebGL. */
function Film({ onFail }: { readonly onFail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    try {
      const stop = startIntroScene(canvas)
      signalIntroStarted()
      return stop
    } catch {
      onFail()
      return undefined
    }
  }, [onFail])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

/**
 * The loader: a short 3D film (blocks fly in out of the dark and snap into the CWP mark, then
 * burst past the camera) with a 0-100 counter, swept off on a slant with a forest panel behind.
 * Without WebGL it is a plain cream screen with the counter. Decorative; the page underneath is
 * already in the DOM for screen readers.
 */
export function IntroScreen({ phase }: { readonly phase: IntroPhase }) {
  const [hasFilm, setHasFilm] = useState(true)
  const [handleFail] = useState(() => () => {
    setHasFilm(false)
    signalIntroStarted()
  })
  if (phase === 'done' || phase === 'settle') return null
  const isLeaving = phaseAtLeast(phase, 'wipe')

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-forest"
        initial={{ clipPath: CLIP_SHOWN }}
        animate={{ clipPath: isLeaving ? CLIP_GONE : CLIP_SHOWN }}
        transition={{ ...WIPE, delay: isLeaving ? 0.1 : 0 }}
      />
      <motion.div
        className={`absolute inset-0 ${hasFilm ? 'bg-night text-cream' : 'bg-cream text-ink'}`}
        initial={{ clipPath: CLIP_SHOWN }}
        animate={{ clipPath: isLeaving ? CLIP_GONE : CLIP_SHOWN }}
        transition={WIPE}
      >
        {hasFilm && <Film onFail={handleFail} />}
        <div className="cb-wrap absolute inset-0 flex flex-col justify-between py-8 md:py-10">
          <motion.div
            className="flex items-center gap-2.5"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <CwpMark className={`h-6 w-auto ${hasFilm ? 'text-leaf' : 'text-forest'}`} />
            <span className="text-[0.95rem] font-semibold tracking-[-0.01em]">
              CWP <span className={`cb-display font-normal italic ${hasFilm ? 'text-leaf' : 'text-forest'}`}>Events</span>
            </span>
          </motion.div>
          <div className="flex items-end justify-between gap-6">
            <Counter className={hasFilm ? 'text-[clamp(3.5rem,9vw,7.5rem)] text-cream/90' : 'text-[clamp(7rem,26vw,22rem)]'} />
            <span className={`cb-label mb-2 ${hasFilm ? 'text-cream/60' : 'text-soft'}`}>Build something</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
