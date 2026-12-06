import type { CwpEvent } from '@/lib/events'

/** The id of an event's card on /events, so other pages can link straight to it. */
export const eventAnchorId = (event: CwpEvent) => `event-${event.id}`
