import LogoLoop, { type LogoItem } from '@/components/bits/LogoLoop'
import { DecodeLabel } from '@/components/Fx'
import { RenderImage } from '@/components/RenderImage'
import { RENDERS, type RenderName } from '@/lib/renders'

const STRIP: readonly RenderName[] = [
  'mouse-sea',
  'alarm-1202',
  'big-demo',
  'viking-chorus',
  'overload',
  'moth',
  'arcade',
  'can-tower',
  'globe',
  'logbook',
  'first-webcam',
  'blue-tooth',
]

const ITEMS: LogoItem[] = STRIP.map((name) => ({
  node: (
    <span className="block h-full w-full overflow-hidden rounded-md">
      <RenderImage name={name} sizes="14rem" decorative className="h-full w-full" />
    </span>
  ),
  title: RENDERS[name].alt,
}))

/** A slow, endless strip of renders (stills, since the strip repeats each one several times) from CWP's 3D shorts. Hover slows it down. */
export function StillsStrip() {
  return (
    <section aria-labelledby="stills-title" className="py-6 md:py-10">
      <div className="cb-wrap mb-5 flex items-baseline justify-between gap-4">
        <h2 id="stills-title" className="cb-label text-fern">
          <DecodeLabel text="From our 3D shorts" />
        </h2>
        <p className="cb-label hidden text-quiet sm:block">Weird true stories from computing</p>
      </div>
      <LogoLoop
        logos={ITEMS}
        speed={45}
        logoHeight={230}
        gap={14}
        hoverSpeed={12}
        fadeOut
        fadeOutColor="#fcf4e8"
        scaleOnHover
        className="!py-1"
        ariaLabel="Renders from CodeWithPurpose 3D shorts"
        renderItem={(item, key) => (
          <span key={key} className="block aspect-[4/5] h-[230px]">
            {'node' in item ? item.node : null}
          </span>
        )}
      />
    </section>
  )
}
