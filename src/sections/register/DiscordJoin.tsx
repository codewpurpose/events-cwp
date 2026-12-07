import { SITE } from '@/lib/site'
import { DiscordIcon } from '@/ui/icons'
import { CheckField } from './fields'

interface DiscordJoinProps {
  readonly joined: boolean
  readonly onJoined: (joined: boolean) => void
  readonly error?: string
}

/** The hackathon runs on Discord, so the form asks people to join it before they register. */
export function DiscordJoin({ joined, onJoined, error }: DiscordJoinProps) {
  return (
    <div className="cb-panel grid gap-4 bg-leaf-wash p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-[0.98rem] leading-[1.5] text-soft">
          <span className="cb-caps text-ink">Join our Discord.</span> Teams, help sessions and announcements all happen there.
        </p>
        <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-leaf">
          <DiscordIcon className="h-4 w-4" />
          Join the Discord <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <CheckField id="joinedDiscord" checked={joined} onCheck={onJoined} error={error}>
        I&rsquo;ve joined the CodeWithPurpose Discord.
      </CheckField>
    </div>
  )
}
