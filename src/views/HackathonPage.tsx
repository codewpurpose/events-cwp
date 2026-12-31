'use client'

import Link from 'next/link'
import { Magnetic, Spot } from '@/components/Fx'
import { InterestButton } from '@/ui/InterestButton'
import { Stagger, StaggerItem } from '@/components/Motion'
import { RenderMedia } from '@/components/RenderMedia'
import { countdownText } from '@/lib/countdownText'
import { formatEventDate, formatEventTime, useEvents, type CwpEvent } from '@/lib/events'
import { HACKATHON_FACTS, HACKATHON_FAQ, HACKATHON_STEPS, HACKATHON_SUMMARY, findHackathon, hackathonPhase } from '@/lib/hackathon'
import type { RenderName } from '@/lib/renders'
import { ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { useIsStaticRender } from '@/lib/staticRender'
import { useNow } from '@/lib/useNow'
import { PageHero, PageSection, SectionTitle } from '@/ui/PageHero'

const MINUTE = 60_000
/** A moving render beside each step. */
const STEP_RENDERS: readonly RenderName[] = ['big-demo', 'overload', 'arcade', 'mouse-sea']
/** Fact blocks cycle through the site's surfaces so the grid reads as blocks, not cards. */
const FACT_SURFACES = ['bg-night text-cream cb-dark', 'bg-leaf-wash text-ink', 'bg-paper text-ink border border-line', 'bg-sand text-ink', 'bg-forest text-cream cb-dark', 'bg-paper text-ink border border-line'] as const

/** Shown only once the sheet has a real date for the hackathon. */
function WhenBlock({ event, now }: { readonly event: CwpEvent; readonly now: Date }) {
  const isStatic = useIsStaticRender()
  const countdown = isStatic ? null : countdownText(event.start, event.end, now)
  return (
    <div className="cb-panel mb-4 bg-leaf-wash p-6 text-ink md:p-8">
      <p className="cb-label text-fern">When</p>
      <p className="cb-display mt-3 text-[clamp(2rem,4vw,3.25rem)]">{formatEventDate(event)}</p>
      <p className="cb-caps mt-3 text-[1.1rem]">{formatEventTime(event)}</p>
      {countdown && <p className="cb-label mt-3 text-fern">{countdown.short === 'Live' ? 'Happening now' : countdown.spoken}</p>}
    </div>
  )
}

export default function HackathonPage() {
  const now = useNow(MINUTE)
  const { events } = useEvents()
  const event = findHackathon(events)
  const phase = hackathonPhase(event, now)
  const dated = event !== null && (phase === 'before' || phase === 'live')

  return (
    <>
      <PageHero
        label="02 / Hackathon"
        title="Our first hackathon"
        description={HACKATHON_SUMMARY}
        meta={[dated ? formatEventDate(event) : 'Date TBA', '3 days', 'Online · Discord']}
        image="overload"
        accent="viking-chorus"
        imageLabel="Mini Hackathon #01"
      >
        {SITE.registrationUrl ? (
          <Magnetic>
            <Link href={ROUTES.register} className="cb-pill cb-pill-leaf" data-cursor-label="Sign up">
              Register <span aria-hidden="true">→</span>
            </Link>
          </Magnetic>
        ) : (
          <InterestButton className="cb-pill cb-pill-leaf" />
        )}
        <Magnetic>
          <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-ink">
            Join our Discord<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Magnetic>
        {dated ? (
          <Magnetic>
            <a href="#faq" className="cb-pill cb-pill-line">
              Questions
            </a>
          </Magnetic>
        ) : (
          <p className="inline-flex min-h-11 items-center px-3 text-[0.95rem] font-semibold text-soft">Date coming soon</p>
        )}
      </PageHero>

      <section aria-labelledby="facts-title" className="cb-wrap pt-6 md:pt-10">
        <h2 id="facts-title" className="sr-only">
          The basics
        </h2>
        {dated && <WhenBlock event={event} now={now} />}
        <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HACKATHON_FACTS.map((fact, index) => (
            <StaggerItem as="li" key={fact.title}>
              <Spot className={`cb-panel flex h-full min-h-[11rem] flex-col justify-between gap-6 p-6 transition-transform duration-500 hover:-translate-y-1 md:p-7 ${FACT_SURFACES[index % FACT_SURFACES.length]}`}>
                <span className="font-mono text-xs opacity-70">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="cb-display text-[clamp(1.6rem,2.4vw,2rem)]">{fact.title}</h3>
                  <p className="mt-2 max-w-sm text-[0.95rem] leading-[1.5] opacity-80">{fact.body}</p>
                </div>
              </Spot>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <PageSection labelledBy="steps-title">
        <SectionTitle id="steps-title" label="How it works">
          Four steps
        </SectionTitle>
        <Stagger as="div" className="mt-6">
          <ol>
            {HACKATHON_STEPS.map((step, index) => (
              <StaggerItem as="li" key={step.title} className="cb-rule group grid gap-2 py-5 md:grid-cols-[4rem_1fr_minmax(0,22rem)_7rem] md:items-center md:gap-6">
                <span className="font-mono text-xs text-fern">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="cb-display text-[clamp(1.6rem,2.8vw,2.25rem)] transition-transform duration-500 group-hover:translate-x-2">{step.title}</h3>
                <p className="text-soft">{step.body}</p>
                <span aria-hidden="true" className="hidden aspect-[4/3] overflow-hidden rounded-md md:block">
                  <RenderMedia name={STEP_RENDERS[index % STEP_RENDERS.length] ?? 'big-demo'} sizes="7rem" decorative className="h-full w-full transition-transform duration-700 group-hover:scale-110" />
                </span>
              </StaggerItem>
            ))}
          </ol>
        </Stagger>
      </PageSection>

      <section id="faq" aria-labelledby="faq-title" className="cb-dark scroll-mt-20 bg-night py-12 text-cream md:py-16">
        <div className="cb-wrap">
        <SectionTitle id="faq-title" label="FAQ">
          Questions
        </SectionTitle>
        <Stagger as="div" className="mt-8">
          <dl>
            {HACKATHON_FAQ.map((item) => (
              <StaggerItem key={item.question} className="cb-rule grid gap-2 py-5 md:grid-cols-2 md:gap-8">
                <dt className="cb-caps text-[1.1rem]">{item.question}</dt>
                <dd className="text-cream/75">{item.answer}</dd>
              </StaggerItem>
            ))}
          </dl>
        </Stagger>
        <div className="cb-panel mt-8 flex flex-wrap items-center justify-between gap-6 bg-moss p-6 md:p-8">
          <div className="max-w-2xl">
            <h3 className="cb-display text-[clamp(1.6rem,2.6vw,2.1rem)]">Want to help or sponsor?</h3>
            <p className="mt-2 text-cream/75">Email the team, or follow us on Instagram for updates.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('CodeWithPurpose hackathon')}`} className="cb-pill cb-pill-leaf">
              Email the team
            </a>
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-line">
              Instagram<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        </div>
      </section>
    </>
  )
}
