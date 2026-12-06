import { Link } from 'react-router'
import { BlurIn, Count, Shine } from '@/components/Fx'
import { Parallax, Stagger, StaggerItem } from '@/components/Motion'
import { RenderMedia } from '@/components/RenderMedia'
import { Reveal } from '@/components/Reveal'
import { ROUTES } from '@/lib/routes'
import { Squares } from '@/ui/Squares'

const STATEMENT = 'An event for every student to build, learn and share.'

/** A centred serif statement with moving renders in the margins, then three big facts. */
export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="relative overflow-hidden py-12 md:py-16">
      <Parallax speed={-80} className="absolute top-6 left-0 hidden w-[13%] aspect-[4/5] overflow-hidden rounded-r-[3px] lg:block">
        <RenderMedia name="globe" sizes="13vw" decorative className="h-full w-full" />
      </Parallax>
      <Parallax speed={60} delay={0.15} className="absolute top-16 right-[5%] hidden w-[9%] aspect-square overflow-hidden rounded-[3px] lg:block">
        <RenderMedia name="arcade" sizes="9vw" decorative className="h-full w-full" />
      </Parallax>

      <div className="cb-wrap flex flex-col items-center text-center">
        <Squares />
        <h2 id="statement-title" className="cb-serif mt-5 max-w-3xl text-[clamp(1.9rem,3.6vw,3rem)]">
          <span className="sr-only">{STATEMENT} Free, for all.</span>
          <span aria-hidden="true">
            <BlurIn text={STATEMENT} className="justify-center" />{' '}
            <em className="inline-block">
              <Shine text="Free, for all." />
            </em>
          </span>
        </h2>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-xl text-[1.05rem] text-soft">
            CodeWithPurpose is a student-run nonprofit. Our events happen online in the Discord, so anyone can join from
            anywhere.
          </p>
          <Link to={ROUTES.hackathon} className="mt-4 inline-block text-[0.95rem] font-semibold text-forest underline underline-offset-4">
            Read the hackathon details
          </Link>
        </Reveal>
      </div>

      <Stagger as="ul" className="cb-wrap mt-10 grid gap-y-8 md:mt-14 md:grid-cols-3">
        <StaggerItem as="li" className="flex flex-col items-center px-6 text-center">
          <span className="cb-title text-[clamp(3.5rem,7vw,6rem)]">
            <Count to={3} /> days
          </span>
          <span className="mt-2 max-w-[16rem] text-[0.95rem] text-soft">Online, on the CodeWithPurpose Discord</span>
        </StaggerItem>
        <StaggerItem as="li" className="flex flex-col items-center px-6 text-center md:border-l md:border-line">
          <em className="cb-title text-[clamp(3.5rem,7vw,6rem)]">
            <Count to={13} suffix="+" />
          </em>
          <span className="mt-2 max-w-[16rem] text-[0.95rem] text-soft">Solo or in a team of up to 3</span>
        </StaggerItem>
        <StaggerItem as="li" className="flex flex-col items-center px-6 text-center md:border-l md:border-line">
          <span className="cb-title text-[clamp(3.5rem,7vw,6rem)]">Free</span>
          <span className="mt-2 max-w-[16rem] text-[0.95rem] text-soft">No entry fee, beginners very welcome</span>
        </StaggerItem>
      </Stagger>
    </section>
  )
}
