import { Link } from 'react-router'
import BounceCards from '@/components/bits/BounceCards'
import { Magnetic } from '@/components/Fx'
import { Stagger, StaggerItem } from '@/components/Motion'
import { renderSrc, type RenderName } from '@/lib/renders'
import { ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { InstagramIcon } from '@/ui/icons'
import { PageHero, PageSection, SectionTitle } from '@/ui/PageHero'

interface Thing {
  readonly title: string
  readonly body: string
  readonly link?: { readonly to: string; readonly label: string }
}

const THINGS_TO_DO: readonly Thing[] = [
  { title: 'Ask questions', body: 'Stuck on a bug or an idea? Ask in the Discord.' },
  { title: "Show what you're building", body: 'Share your projects and see what other students are making.' },
  { title: 'Hear about events first', body: 'New events are announced in the Discord before anywhere else.', link: { to: ROUTES.events, label: "See what's on" } },
]

const STACK: readonly RenderName[] = ['viking-chorus', 'globe', 'first-webcam', 'moth', 'arcade']

export default function CommunityPage() {
  return (
    <>
      <title>Community · CWP Events</title>
      <PageHero
        label="05 / Community"
        title="Come hang out"
        description="Ask questions, show what you're building and hear about every event first in the CodeWithPurpose Discord. Free, for students ages 13 and up."
        meta={['CWP Discord', 'Free · 13+']}
        image="globe"
        accent="logbook"
        imageLabel="CWP Discord"
      >
        <Magnetic>
          <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-ink">
            Join the Discord<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Magnetic>
        <Magnetic>
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-line">
            Instagram<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Magnetic>
      </PageHero>

      <div aria-hidden="true" className="hidden justify-center overflow-hidden py-2 sm:flex">
        <BounceCards
          images={STACK.map((name) => renderSrc(name, 540))}
          containerWidth={560}
          containerHeight={260}
          cardSize={180}
          spread={110}
          rotation={8}
          borderColor="#fffbf5"
          borderWidth={5}
          radius={10}
          enableHover
          className="max-w-full"
        />
      </div>

      <PageSection labelledBy="todo-title">
        <SectionTitle id="todo-title" label="In the Discord">
          Things to do
        </SectionTitle>
        <Stagger as="div" className="mt-6">
          <ol>
          {THINGS_TO_DO.map((item, index) => (
            <StaggerItem as="li" key={item.title} className="cb-rule grid gap-2 py-5 md:grid-cols-[4rem_1fr_minmax(0,22rem)] md:items-baseline md:gap-6">
              <span className="font-mono text-xs text-fern">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="cb-display text-[clamp(1.6rem,2.8vw,2.25rem)]">{item.title}</h3>
              <div>
                <p className="text-soft">{item.body}</p>
                {item.link && (
                  <Link to={item.link.to} className="mt-3 inline-block text-[0.95rem] font-semibold text-forest underline underline-offset-4">
                    {item.link.label}
                  </Link>
                )}
              </div>
            </StaggerItem>
          ))}
          </ol>
        </Stagger>
      </PageSection>

      <section aria-labelledby="instagram-title" className="cb-wrap pb-12 md:pb-16">
        <div className="cb-dark cb-panel flex flex-wrap items-end justify-between gap-6 bg-night p-6 text-cream md:p-10">
          <div className="max-w-xl">
            <InstagramIcon className="h-8 w-8 text-leaf" />
            <h2 id="instagram-title" className="cb-display mt-4 text-[clamp(1.9rem,3.4vw,2.75rem)]">
              Follow along on Instagram
            </h2>
            <p className="mt-3 text-cream/75">Our shorts about the strangest true stories in computing live there.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-leaf">
              Follow on Instagram<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link to={ROUTES.gallery} className="cb-pill cb-pill-line">
              See the gallery
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
