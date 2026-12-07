import { useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { routeKey } from '@/lib/publicPath'
import { NAV_LINKS, ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { CwpMark } from './icons'
import { SocialLinks } from './SocialLinks'
import { Squares } from './Squares'

function MenuIcon({ open }: { readonly open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M3 6h10M3 10h10" />}
    </svg>
  )
}

/**
 * A quiet top bar: Discord, Instagram and interest-form icons on the left, the CWP mark centred, a Register link and a round Menu button on the right
 * that opens a full-screen page list.
 */
export function Header() {
  const pathname = routeKey(usePathname())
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
        <SocialLinks className="justify-self-start" />
        <Link href={ROUTES.home} aria-label="CWP Events home" className="flex flex-col items-center gap-1 text-ink">
          <CwpMark className="h-6 w-auto" />
          <Squares />
        </Link>
        <div className="flex items-center gap-2 justify-self-end sm:gap-3">
        <Link
          href={ROUTES.register}
          aria-current={pathname === ROUTES.register ? 'page' : undefined}
          className="cb-pill cb-pill-leaf min-h-9 gap-0 px-3 text-[0.8rem] sm:min-h-10 sm:px-4 sm:text-[0.85rem]"
        >
          Register<span className="hidden sm:inline">&nbsp;for the hackathon</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenOn(menuOpen ? null : pathname)}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          className="inline-flex cursor-pointer items-center gap-3 text-[0.8rem] font-semibold tracking-[0.06em] uppercase text-soft"
        >
          <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
          <span className="sr-only sm:hidden">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink shadow-[0_1px_3px_rgb(30_60_44/0.18)]">
            <MenuIcon open={menuOpen} />
          </span>
        </button>
        </div>
      </div>
    </header>

    {/* Outside the header: its backdrop blur would otherwise trap this fixed overlay inside it. */}
    {menuOpen && (
        <nav id="site-menu" aria-label="Primary" onKeyDown={closeOnEscape} className="fixed inset-0 z-30 overflow-y-auto bg-cream pt-16">
          <ul className="cb-wrap flex min-h-full flex-col items-center justify-center gap-1 py-10 text-center">
            {[{ to: ROUTES.home, label: 'Home' }, ...NAV_LINKS].map((link, index) => (
              <li key={link.to}>
                <Link
                  href={link.to}
                  onClick={close}
                  aria-current={pathname === link.to ? 'page' : undefined}
                  className={`cb-title inline-block py-1 text-[clamp(2.6rem,7vw,5rem)] transition-colors hover:text-forest ${pathname === link.to ? 'text-forest' : ''}`}
                >
                  {index % 2 === 1 ? <em>{link.label}</em> : link.label}
                </Link>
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
