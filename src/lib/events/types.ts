/** One row of the CWP events sheet, cleaned up and resolved to real instants. */
export interface CwpEvent {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly category: string
  readonly imageUrl: string | null
  readonly rsvpUrl: string | null
  /** Empty when the sheet has no location; the UI then says "Online · Discord". */
  readonly location: string
  /** The date exactly as typed in the sheet. */
  readonly dateLabel: string
  /** The time exactly as typed in the sheet. */
  readonly timeLabel: string
  /** Null when the sheet's date can't be read (the event shows as "Date TBA"). */
  readonly start: Date | null
  /** Exclusive end. A one-hour default when the sheet gives no end (see endKnown). */
  readonly end: Date | null
  readonly allDay: boolean
  /** True when the sheet gave the end; false when `end` is the default. */
  readonly endKnown: boolean
}
