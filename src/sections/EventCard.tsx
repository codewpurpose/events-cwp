import { useState, type KeyboardEvent } from 'react'
import { Glare } from '@/components/Fx'
import { RenderReel } from '@/components/RenderReel'
import {
  dateBadge,
  downloadIcs,
  formatEventDate,
  formatEventTime,
  formatLocalTime,
  googleCalendarUrl,
  isLive,
  visitorTimeZone,
  type CwpEvent,
} from '@/lib/events'
import { fallbackRender, loopReel, renderFromUrl } from '@/lib/renders'
import { useIsStaticRender } from '@/lib/staticRender'
import { cn } from '@/lib/utils'

const IMAGE_SIZES = '(min-width: 1024px) 16rem, 60vw'
/** Descriptions longer than this get a More/Less toggle. */
const DESCRIPTION_CLAMP_CHARS = 180
const MENU_ITEM =
  'flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-[0.92rem] text-cream/85 hover:bg-leaf hover:text-night'

function EventImage({ event }: { readonly event: CwpEvent }) {
  const className = 'h-full w-full'
  const render = renderFromUrl(event.imageUrl)
  // A 3D-short render (picked, or by category): cycle through the loops, starting with that one.
  if (event.imageUrl && !render) {
    return <img src={event.imageUrl} alt="" loading="lazy" decoding="async" className={cn('object-cover', className)} />
  }
  const reelStart = render ?? fallbackRender(event.category)
  return <RenderReel names={loopReel(reelStart)} sizes={IMAGE_SIZES} className={className} />
}

/** Keeps "6:00 PM" and "Dec 11" on one line when the text wraps. */
function keepTogether(text: string): string {
  return text.replace(/(\d) ([AP]M)\b/g, '$1 $2').replace(/\b([A-Z][a-z]{2}) (\d{1,2})\b/g, '$1 $2')
}

/** Escape closes the calendar menu and puts focus back on its toggle. */
function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  const details = event.currentTarget
  if (event.key !== 'Escape' || !details.open) return
  details.open = false
  details.querySelector('summary')?.focus()
}

/** Calendar date in the display face: month, a huge numeral, weekday. */
function DateBlock({ event }: { readonly event: CwpEvent }) {
  const badge = dateBadge(event)
  return (
    <div className="flex flex-col [grid-area:date]">
      {badge ? (
        <>
          <span className="cb-label text-fern">{badge.month}</span>
          <span className="cb-display mt-1 text-[3.25rem] tabular-nums lg:text-[4rem]">{badge.day}</span>
          <span className="cb-label mt-2 text-quiet">{badge.weekday}</span>
        </>
      ) : (
        <span className="cb-display text-[1.75rem] text-quiet lg:text-[2rem]">
          Date
          <br />
          <em>TBA</em>
        </span>
      )}
    </div>
  )
}

function Description({ text }: { readonly text: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="mt-4">
      <p className={cn('max-w-[60ch] break-words text-[0.95rem] leading-[1.6] text-soft', !expanded && 'line-clamp-3')}>
        {text}
      </p>
      {text.length > DESCRIPTION_CLAMP_CHARS && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-1 cursor-pointer text-[0.9rem] font-semibold text-forest underline underline-offset-4"
        >
          {expanded ? 'Less' : 'More'}
        </button>
      )}
    </div>
  )
}

function CalendarMenu({ event, onIcs }: { readonly event: CwpEvent; readonly onIcs: () => void }) {
  const calendarUrl = googleCalendarUrl(event)
  return (
    <details onKeyDown={closeOnEscape} className="group relative w-full sm:w-auto">
      <summary className="cb-pill cb-pill-line w-full list-none [&::-webkit-details-marker]:hidden">
        Add to calendar{' '}
        <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="mt-2 grid gap-0.5 rounded-xl bg-night p-1.5 shadow-lg sm:absolute sm:left-0 sm:z-20 sm:w-60">
        {calendarUrl && (
          <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className={MENU_ITEM}>
            Google Calendar
          </a>
        )}
        <button type="button" onClick={onIcs} className={MENU_ITEM}>
          Apple Calendar (.ics)
        </button>
        <button type="button" onClick={onIcs} className={MENU_ITEM}>
          Outlook (.ics)
        </button>
      </div>
    </details>
  )
}

interface EventCardProps {
  readonly event: CwpEvent
  readonly now: Date
}

/** One event on the schedule: a full-width row between dashed rules, with a name-tagged image. */
export function EventCard({ event, now }: EventCardProps) {
  const [notice, setNotice] = useState<string | null>(null)
  // The still version is read long after it was built, by visitors in any time zone.
  const isStatic = useIsStaticRender()
  const live = !isStatic && isLive(event, now)
  const localTime = isStatic ? null : formatLocalTime(event, visitorTimeZone())

  const handleIcs = () =>
    setNotice(
      downloadIcs(event)
        ? 'Calendar file downloaded. Open it to add the event.'
        : "Couldn't make the calendar file. Try the Google Calendar link instead.",
    )

  return (
    <article className="cb-rule grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 py-8 [grid-template-areas:'date''img''body''actions'] sm:grid-cols-[8rem_minmax(0,1fr)] sm:[grid-template-areas:'date_img''body_body''actions_actions'] lg:grid-cols-[9rem_minmax(0,1fr)_16rem] lg:[grid-template-areas:'date_body_img''date_actions_img']">
      <DateBlock event={event} />

      <figure className="cb-photo cb-panel flex flex-col self-start [grid-area:img]">
        <div className="aspect-[16/10] overflow-hidden lg:aspect-[4/3]">
          <Glare>
            <EventImage event={event} />
          </Glare>
        </div>
        <figcaption className="cb-tag bg-leaf-wash text-moss">
          <span>{event.category}</span>
          {live && <span className="ml-auto">● Live now</span>}
        </figcaption>
      </figure>

      <div className="min-w-0 [grid-area:body]">
        <h3 className="cb-display break-words text-[clamp(1.75rem,3vw,2.5rem)]">{event.title}</h3>
        <div className="cb-caps mt-4 text-[0.98rem]">
          <p>{keepTogether(formatEventDate(event))}</p>
          <p>{keepTogether(formatEventTime(event))}</p>
          {localTime && <p className="text-quiet">Your time: {keepTogether(localTime)}</p>}
          {event.location && <p className="cb-label mt-2 text-quiet">{event.location}</p>}
        </div>
        {event.description && <Description text={event.description} />}
      </div>

      <div className="flex flex-col gap-2 [grid-area:actions] sm:flex-row sm:flex-wrap sm:items-start">
        {event.rsvpUrl && (
          <a
            href={event.rsvpUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`RSVP for ${event.title} (opens in a new tab)`}
            className="cb-pill cb-pill-ink w-full sm:w-auto"
          >
            RSVP <span aria-hidden="true">→</span>
          </a>
        )}
        {event.start && <CalendarMenu event={event} onIcs={handleIcs} />}
        <p role="status" className="text-[0.85rem] text-quiet empty:hidden sm:basis-full">
          {notice}
        </p>
      </div>
    </article>
  )
}
