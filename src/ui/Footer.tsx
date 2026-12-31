import type { ReactNode } from 'react'
import Link from 'next/link'
import { NAV_LINKS, ROUTES } from '@/lib/routes'
import { Badge, Marquee } from '@/components/FxLoop'
import { SITE } from '@/lib/site'
import { useStaticBuildTime } from '@/lib/staticRender'
import { CwpMark, DiscordIcon, InstagramIcon } from './icons'

const ORG_LINKS: readonly { readonly href: string; readonly label: string }[] = [
  { href: SITE.orgUrl, label: 'Main site' },
  { href: `${SITE.orgUrl}/courses/`, label: 'Courses' },
  { href: `${SITE.orgUrl}/chapters/`, label: 'Chapters' },
  { href: `${SITE.orgUrl}/donate/`, label: 'Donate' },
]

/** Read once at load; the footer doesn't need to tick over at midnight on New Year's. */
const LOADED_AT = Date.now()

function Column({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div>
      <h3 className="cb-label mb-4 text-cream/55">{title}</h3>
      <ul className="text-[0.95rem]">{children}</ul>
    </div>
  )
}

/** At least 44px each way, so links are easy to tap. */
const TAP_TARGET = 'inline-flex min-h-11 min-w-11 items-center'
const LINK = `${TAP_TARGET} text-cream/85 transition-colors hover:text-leaf`

/** Deep moss closing block: a line about CWP, link columns, the mark. */
export function Footer() {
  // UTC, so the year in the HTML can't differ from the one the browser works out.
  const year = new Date(useStaticBuildTime() ?? LOADED_AT).getUTCFullYear()
  return (
    <footer className="cb-dark overflow-hidden bg-night text-cream">
      <div className="border-b border-line-dark py-5 text-leaf/90">
        <Marquee rows={['Build something ✦ Learn something ✦ Share something ✦ ']} className="cb-title px-3 text-[clamp(2.2rem,5vw,4rem)]" />
      </div>
      <div className="cb-wrap grid gap-12 py-12 md:py-14 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Badge text="BUILT BY STUDENTS • FOR STUDENTS • " size={104} color="#b2ddb5" className="absolute -top-3 right-0 hidden sm:block lg:right-6" />
          <CwpMark className="h-9 w-auto text-leaf" />
          <p className="cb-display mt-6 text-[clamp(1.85rem,3vw,2.5rem)]">
            Built by students, <em>for students.</em>
          </p>
          <p className="mt-4 max-w-sm text-[0.95rem] text-cream/70">
            Free coding events from CodeWithPurpose, a student-run nonprofit making tech education free and accessible for
            everyone, everywhere.
          </p>
          <a href={`mailto:${SITE.email}`} className={`${TAP_TARGET} mt-2 text-[0.95rem] text-leaf underline underline-offset-4`}>
            {SITE.email}
          </a>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          <Column title="Events">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link href={link.to} className={LINK}>
                  {link.label}
                </Link>
              </li>
            ))}
          </Column>
          <Column title="CodeWithPurpose">
            {ORG_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className={LINK}>
                  {link.label}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Community">
            <li>
              <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className={`${LINK} gap-2`}>
                <DiscordIcon className="h-4 w-4" /> Discord
              </a>
            </li>
            <li>
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className={`${LINK} gap-2`}>
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            </li>
          </Column>
        </div>
      </div>
      <div className="cb-wrap">
        <div className="cb-rule flex flex-wrap items-center justify-between gap-3 py-6 text-[0.85rem] text-cream/55">
          <p>© {year} CodeWithPurpose</p>
          <p>Times in {SITE.timeZoneLabel} unless noted</p>
          <Link href={ROUTES.home} className={`${TAP_TARGET} hover:text-leaf`}>
            CWP Events home
          </Link>
        </div>
      </div>
    </footer>
  )
}
