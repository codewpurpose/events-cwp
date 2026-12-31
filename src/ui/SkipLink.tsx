/** Lets keyboard users jump past the header. Hidden until it has focus. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-leaf focus:px-4 focus:py-3 focus:text-sm focus:text-ink"
    >
      Skip to main content
    </a>
  )
}
