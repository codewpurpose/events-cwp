import { Link } from 'react-router'
import { Spot } from '@/components/Fx'
import { Stagger, StaggerItem } from '@/components/Motion'
import { RenderMedia } from '@/components/RenderMedia'
import { HACKATHON_STEPS } from '@/lib/hackathon'
import type { RenderName } from '@/lib/renders'
import { ROUTES } from '@/lib/routes'
import { SectionTitle } from '@/ui/PageHero'

const PAGES: readonly { readonly to: string; readonly title: string; readonly note: string; readonly render: RenderName }[] = [
  { to: ROUTES.events, title: 'Events', note: 'Everything on the calendar', render: 'big-demo' },
  { to: ROUTES.hackathon, title: 'Hackathon', note: 'Our first one, date TBA', render: 'overload' },
  { to: ROUTES.gallery, title: 'Gallery', note: 'Stills from our 3D shorts', render: 'mouse-sea' },
  { to: ROUTES.community, title: 'Community', note: 'Come hang out', render: 'globe' },
]

/** The hackathon's steps as four cards, then an index of every page. */
export function Agenda({ dateLine }: { readonly dateLine: string | null }) {
  return (
    <>
      <section aria-labelledby="agenda-title" className="cb-wrap py-10 md:py-14">
        <div className="flex flex-col items-center gap-4 text-center">
          <SectionTitle id="agenda-title" label="How it works">
            Four steps to <em className="text-forest">take part</em>
          </SectionTitle>
          <p className="cb-chip">{dateLine ?? 'Date TBA'} · 3 days</p>
        </div>
        <Stagger as="div" className="mt-8">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HACKATHON_STEPS.map((step, index) => (
              <StaggerItem as="li" key={step.title}>
                <Spot className="cb-panel flex h-full min-h-[12rem] flex-col justify-between gap-6 border border-line bg-paper p-6 transition-transform duration-500 hover:-translate-y-1">
                  <span className="font-mono text-xs text-fern">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="cb-display text-[1.6rem]">{step.title}</h3>
                    <p className="mt-2 text-[0.95rem] text-soft">{step.body}</p>
                  </div>
                </Spot>
              </StaggerItem>
            ))}
          </ol>
        </Stagger>
      </section>

      <section aria-labelledby="index-title" className="cb-wrap pb-10 md:pb-14">
        <div className="cb-dark cb-panel bg-night px-6 py-9 text-cream md:px-10 md:py-11">
          <h2 id="index-title" className="cb-label text-leaf">
            Around CWP Events
          </h2>
          <ul className="mt-5">
            {PAGES.map((page, index) => (
              <li key={page.to} className="cb-rule first:border-t-0">
                <Link to={page.to} data-cursor-label={page.title} className="cb-row-link group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-4">
                  <span className="font-mono text-xs text-cream/50">{String(index + 1).padStart(2, '0')}</span>
                  <span className="cb-row-text">
                    <span className="cb-display block text-[clamp(1.6rem,3vw,2.4rem)]">{page.title}</span>
                    <span className="text-[0.9rem] text-cream/65 md:hidden">{page.note}</span>
                  </span>
                  <span className="text-[0.95rem] text-cream/65">
                    <span className="hidden md:inline">{page.note} </span>→
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-[30%] z-10 hidden aspect-[4/3] w-44 -translate-y-1/2 scale-75 -rotate-3 overflow-hidden rounded-md opacity-0 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-100 group-hover:rotate-0 group-hover:opacity-100 lg:block"
                  >
                    <RenderMedia name={page.render} sizes="11rem" decorative className="h-full w-full" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
