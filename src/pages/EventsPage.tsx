import { useState } from 'react'
import { motion } from 'motion/react'
import { Magnetic } from '@/components/Fx'
import { EASE_OUT } from '@/lib/motion'
import { formatEventDate, splitEvents, useEvents, type CwpEvent, type EventsState } from '@/lib/events'
import { ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { useNow } from '@/lib/useNow'
import { DiscordCta } from '@/sections/DiscordCta'
import { EventCard } from '@/sections/EventCard'
import { eventAnchorId } from '@/sections/eventAnchor'
import { PageHero, PageSection } from '@/ui/PageHero'

const MINUTE = 60_000
const ALL = 'All'

interface CategoryFilterProps {
  readonly categories: readonly string[]
  readonly active: string
  readonly onChange: (category: string) => void
}

function CategoryFilter({ categories, active, onChange }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button key={category} type="button" aria-pressed={category === active} onClick={() => onChange(category)} className="cb-pill cb-pill-line min-h-10">
          {category}
        </button>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="cb-dark cb-panel mt-8 bg-night p-8 text-cream md:p-12">
      <p className="cb-display text-[clamp(1.9rem,3.4vw,2.6rem)]">Nothing on the calendar yet.</p>
      <p className="mt-4 text-cream/75">New events are announced in the Discord first.</p>
      <Magnetic className="mt-6 inline-block">
        <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-leaf">
          Join the Discord
        </a>
      </Magnetic>
    </div>
  )
}

function PastEvents({ events }: { readonly events: readonly CwpEvent[] }) {
  const [showPast, setShowPast] = useState(false)
  return (
    <section aria-labelledby="past-events-title" className="mt-12">
      <div className="cb-rule flex flex-wrap items-end justify-between gap-4 pt-6">
        <h2 id="past-events-title" className="cb-display text-[2rem]">
          Past events
        </h2>
        <button type="button" onClick={() => setShowPast((value) => !value)} aria-expanded={showPast} className="cb-pill cb-pill-line">
          {showPast ? 'Hide past events' : 'Show past events'}
        </button>
      </div>
      {showPast && (
        <ul className="mt-6">
          {events.map((event) => (
            <li key={event.id} className="cb-rule cb-caps flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 text-[1.02rem]">
              <span className="min-w-0 break-words">{event.title}</span>
              <span className="text-quiet">{formatEventDate(event)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function StatusNotice({ state }: { readonly state: EventsState }) {
  if (state.status === 'error') {
    return (
      <p role="status" className="mt-6 text-soft">
        Couldn&apos;t reach the live schedule. Every event is announced in our Discord.
      </p>
    )
  }
  if (state.source === 'sample') {
    return <p className="cb-label mt-6 text-quiet">Sample schedule · goes live once the Google Sheet link is added</p>
  }
  return null
}

function Schedule({ state, now }: { readonly state: EventsState; readonly now: Date }) {
  const [filter, setFilter] = useState(ALL)
  const { upcoming, past } = splitEvents(state.events, now)
  const categories = [ALL, ...new Set(upcoming.map((event) => event.category))]
  const active = categories.includes(filter) ? filter : ALL
  const shown = active === ALL ? upcoming : upcoming.filter((event) => event.category === active)
  const loading = state.status === 'loading'

  return (
    <PageSection id="schedule" labelledBy="schedule-title">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 id="schedule-title" className="cb-display text-[clamp(2rem,3.6vw,3rem)]">
          Upcoming <span className="font-mono text-[0.45em] tracking-normal text-fern align-[0.35em]">({shown.length})</span>
        </h2>
        {categories.length > 2 && <CategoryFilter categories={categories} active={active} onChange={setFilter} />}
      </div>
      <StatusNotice state={state} />
      {loading && <p className="mt-10 text-soft">Loading the schedule…</p>}
      {!loading && upcoming.length === 0 && <EmptyState />}
      {shown.length > 0 && (
        <ol className="mt-6">
          {shown.map((event) => (
            // Lifted above later rows while its calendar menu is open, so the menu isn't painted over.
            <motion.li
              key={event.id}
              id={eventAnchorId(event)}
              className="relative scroll-mt-20 has-[details[open]]:z-20"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
            >
              <EventCard event={event} now={now} />
            </motion.li>
          ))}
        </ol>
      )}
      {past.length > 0 && <PastEvents events={past} />}
    </PageSection>
  )
}

export default function EventsPage() {
  const now = useNow(MINUTE)
  const state = useEvents()
  return (
    <>
      <title>Events · CWP Events</title>
      <PageHero
        label="01 / Events"
        title="On the calendar"
        description="Everything happens online in the CodeWithPurpose Discord. Times are in Pacific Time, and we show yours too."
        meta={['Online', 'CWP Discord', 'Free · 13+']}
        image="big-demo"
        accent="first-webcam"
        imageLabel="Upcoming events"
      />
      <Schedule state={state} now={now} />
      <DiscordCta secondary={{ to: ROUTES.hackathon, label: 'See the hackathon' }} />
    </>
  )
}
