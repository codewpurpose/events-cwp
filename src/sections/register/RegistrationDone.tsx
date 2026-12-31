import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { Magnetic } from '@/components/Fx'
import { EASE_OUT } from '@/lib/motion'
import { SITE } from '@/lib/site'
import { DiscordIcon } from '@/ui/icons'

interface RegistrationDoneProps {
  readonly name: string
  /** 'new': just registered. 'already': this device already has their sign-up. */
  readonly variant?: 'new' | 'already'
  /** Clears this device's sign-up so a brother, sister or friend can use the form. */
  readonly onRegisterAnother?: () => void
}

const COPY = {
  new: {
    label: 'You’re in',
    lead: 'Thanks',
    tail: 'See you there.',
    body: 'We’ve saved your spot. The date and joining details go out by email and in our Discord first, so make sure you’re in the server. If you had registered before, we keep your first sign-up.',
  },
  already: {
    label: 'Already registered',
    lead: 'You’re signed up',
    tail: 'Nothing more to do.',
    body: `Each person registers once, and we already have yours. To change an answer, email ${SITE.email}.`,
  },
} as const

/** Shown in place of the form once someone has registered. Focus moves here so screen readers hear it. */
export function RegistrationDone({ name, variant = 'new', onRegisterAnother }: RegistrationDoneProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])
  const firstName = name.split(/\s+/)[0] ?? ''
  const copy = COPY[variant]

  return (
    <motion.div
      className="cb-dark cb-panel bg-moss p-8 text-cream md:p-12"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
    >
      <p className="cb-label text-leaf">{copy.label}</p>
      <h2 ref={headingRef} tabIndex={-1} className="cb-display mt-3 text-[clamp(2.2rem,4.4vw,3.6rem)] outline-none">
        {copy.lead}
        {firstName ? `, ${firstName}` : ''}. <em>{copy.tail}</em>
      </h2>
      <p className="mt-4 max-w-xl text-[1.05rem] text-cream/80">{copy.body}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Magnetic>
          <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-leaf">
            <DiscordIcon className="h-4 w-4" />
            Join the Discord<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Magnetic>
        {onRegisterAnother && (
          <button type="button" onClick={onRegisterAnother} className="cb-pill cb-pill-line">
            Register someone else
          </button>
        )}
      </div>
    </motion.div>
  )
}
