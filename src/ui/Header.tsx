import { useState, type KeyboardEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { NAV_LINKS, ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { DiscordIcon, CwpMark } from './icons'
import { Squares } from './Squares'

function MenuIcon({ open }: { readonly open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M3 6h10M3 10h10" />}
    </svg>
  )
}

/**
 * A quiet top bar: Discord on the left, the CWP mark centred, a round Menu button on the right
 * that opens a full-screen page list.
 */
export function Header() {
  const { pathname } = useLocation()
  // The page the menu was opened on. Navigating anywhere else closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const menuOpen = openOn === pathname
  const close = () => setOpenOn(null)
  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') close()
  }

  return (
    <>
    <header className="sticky top-0 z-40 bg-cream/85 backdrop-blur-md" onKeyDown={closeOnEscape}>
      <div className="cb-wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center">
        <a
          href={SITE.discordUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 justify-self-start text-[0.8rem] font-semibold tracking-[0.06em] uppercase text-soft transition-colors hover:text-forest"
        >
          <DiscordIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Join Discord</span>
          <span className="sr-only sm:hidden">Join Discord</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Link to={ROUTES.home} aria-label="CWP Events home" className="flex flex-col items-center gap-1 text-ink">
          <CwpMark className="h-6 w-auto" />
          <Squares />
        </Link>
        <button
          type="button"
          onClick={() => setOpenOn(menuOpen ? null : pathname)}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          className="inline-flex cursor-pointer items-center gap-3 justify-self-end text-[0.8rem] font-semibold tracking-[0.06em] uppercase text-soft"
        >
          <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
          <span className="sr-only sm:hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink shadow-[0_1px_3px_rgb(30_60_44/0.18)]">
            <MenuIcon open={menuOpen} />
          </span>
        </button>
      </div>
    </header>

    {/* Outside the header: its backdrop blur would otherwise trap this fixed overlay inside it. */}
    {menuOpen && (
        <nav id="site-menu" aria-label="Primary" onKeyDown={closeOnEscape} className="fixed inset-0 z-30 overflow-y-auto bg-cream pt-16">
          <ul className="cb-wrap flex min-h-full flex-col items-center justify-center gap-1 py-10 text-center">
            {[{ to: ROUTES.home, label: 'Home' }, ...NAV_LINKS].map((link, index) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `cb-title inline-block py-1 text-[clamp(2.6rem,7vw,5rem)] transition-colors hover:text-forest ${isActive ? 'text-forest' : ''}`
                  }
                >
                  {index % 2 === 1 ? <em>{link.label}</em> : link.label}
                </NavLink>
              </li>
            ))}
            <li className="mt-8">
              <a href={SITE.orgUrl} className="text-[0.95rem] text-soft underline underline-offset-4 hover:text-forest">
                CodeWithPurpose main site
              </a>
            </li>
          </ul>
        </nav>
      )}
    </>
  )
}
