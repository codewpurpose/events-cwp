import { Link } from 'react-router'
import { BinaryField } from '@/components/BinaryField'
import { Magnetic, RiseText, Shine, StarButton } from '@/components/Fx'
import { SITE } from '@/lib/site'
import { DiscordIcon } from '@/ui/icons'

interface DiscordCtaProps {
  readonly title?: string
  readonly body?: string
  /** A second, quieter action. */
  readonly secondary?: { readonly to: string; readonly label: string }
}

/** Closing panel: a strip of the 0/1 field beside an invite to the Discord. */
export function DiscordCta({
  title = 'Hear about every event first.',
  body = 'New events are announced in the CodeWithPurpose Discord before anywhere else. Free, for students 13+.',
  secondary,
}: DiscordCtaProps) {
  return (
    <section aria-labelledby="discord-cta-title" className="cb-wrap pb-12 md:pb-16">
      <div className="cb-dark cb-panel grid bg-moss text-cream lg:grid-cols-12">
        <div className="h-36 lg:col-span-4 lg:h-auto">
          <BinaryField ink="#2a5038" offDigit="rgba(178, 221, 181, 0.28)" />
        </div>
        <div className="px-6 py-9 md:px-10 md:py-12 lg:col-span-8">
          <p className="cb-label">
            <Shine text="CWP Discord" dark />
          </p>
          <RiseText id="discord-cta-title" text={title} className="cb-display mt-3 max-w-2xl text-[clamp(2rem,3.8vw,3.1rem)]" />
          <p className="mt-4 max-w-lg text-[1.05rem] text-cream/80">{body}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Magnetic>
              <StarButton href={SITE.discordUrl} className="cb-pill">
                <DiscordIcon className="h-4 w-4" />
                Join the Discord<span className="sr-only"> (opens in a new tab)</span>
              </StarButton>
            </Magnetic>
            {secondary && (
              <Magnetic>
                <Link to={secondary.to} className="cb-pill cb-pill-line">
                  {secondary.label}
                </Link>
              </Magnetic>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
