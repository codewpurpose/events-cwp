/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google Form link for the "I'm interested" button. Empty hides the button. */
  readonly VITE_INTEREST_FORM_URL?: string
  /** Published Google Sheet CSV link for events. Empty = use src/data/events.sample.csv. */
  readonly VITE_EVENTS_CSV_URL?: string
  /** Discord invite code for join buttons and the live member count. */
  readonly VITE_DISCORD_INVITE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
