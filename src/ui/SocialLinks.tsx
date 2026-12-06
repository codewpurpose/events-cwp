import type { ComponentType } from 'react'
import { SITE } from '@/lib/site'
import { DiscordIcon, FormIcon, InstagramIcon } from './icons'

interface SocialLink {
  readonly href: string
  /** Shown in the bubble on hover or keyboard focus, and read out as the link's name. */
  readonly label: string
  readonly Icon: ComponentType<{ readonly className?: string }>
}

/** Discord, Instagram and (once the form exists) the interest form. */
function socialLinks(): readonly SocialLink[] {
  const links: SocialLink[] = [
    { href: SITE.discordUrl, label: 'Join our Discord', Icon: DiscordIcon },
    { href: SITE.instagramUrl, label: 'Follow on Instagram', Icon: InstagramIcon },
  ]
  return SITE.interestFormUrl
    ? [...links, { href: SITE.interestFormUrl, label: "I'm interested", Icon: FormIcon }]
    : links
}

/**
 * Round icon buttons. Hovering or focusing one lifts it, turns it green and pops a little
 * label bubble out underneath saying what it is. All open in a new tab.
 */
export function SocialLinks({ className }: { readonly className?: string }) {
  return (
    <ul className={`flex items-center gap-1.5 ${className ?? ''}`}>
      {socialLinks().map(({ href, label, Icon }) => (
        <li key={label} className="relative">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            data-cursor-label={label}
            className="peer flex h-9 w-9 items-center justify-center rounded-full bg-paper text-soft shadow-[0_1px_3px_rgb(30_60_44/0.18)] transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5 hover:scale-110 hover:bg-forest hover:text-cream focus-visible:-translate-y-0.5 focus-visible:scale-110 focus-visible:bg-forest focus-visible:text-cream"
          >
            <Icon className="h-4 w-4" />
          </a>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-full left-1/2 mt-2 -translate-x-1/2 -translate-y-1 scale-90 whitespace-nowrap rounded-full bg-night px-3 py-1.5 text-[0.72rem] font-semibold tracking-[0.04em] text-cream opacity-0 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] peer-hover:translate-y-0 peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:translate-y-0 peer-focus-visible:scale-100 peer-focus-visible:opacity-100"
          >
            {label}
          </span>
        </li>
      ))}
    </ul>
  )
}
