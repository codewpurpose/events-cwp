import { DecodeLabel } from '@/components/Fx'
import { Marquee } from '@/components/FxLoop'

const LANGUAGES = ['Python', 'JavaScript', 'Scratch', 'HTML & CSS'] as const
const ROW_A = 'Python ✦ JavaScript ✦ Scratch ✦ HTML & CSS ✦ '
const ROW_B = 'any language you like ✦ beginners welcome ✦ '

/** The languages people can build with, as two rows of big words sliding with the scroll. */
export function Languages() {
  return (
    <section aria-labelledby="languages-title" className="overflow-hidden py-8 md:py-12">
      <div className="cb-wrap flex flex-col items-center text-center">
        <h2 id="languages-title" className="cb-label text-fern">
          <DecodeLabel text="What you can build with" />
        </h2>
        <p className="sr-only">
          {LANGUAGES.join(', ')}, or any language you like. Beginners very welcome.
        </p>
      </div>
      <div className="mt-5 [&_.parallax:nth-child(2)]:text-forest [&_.parallax:nth-child(2)]:italic">
        <Marquee rows={[ROW_A, ROW_B]} className="cb-title px-3 text-[clamp(2.6rem,7vw,6rem)] leading-[1.05]" />
      </div>
    </section>
  )
}
