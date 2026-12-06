import { Magnetic } from '@/components/Fx'
import { SITE } from '@/lib/site'

/**
 * "I'm interested" opens the hackathon interest Google Form in a new tab. Renders nothing until
 * the form link is set (SITE.interestFormUrl), so there is never a dead button.
 */
export function InterestButton({ className = 'cb-pill cb-pill-ink' }: { readonly className?: string }) {
  if (!SITE.interestFormUrl) return null
  return (
    <Magnetic>
      <a href={SITE.interestFormUrl} target="_blank" rel="noopener noreferrer" className={className} data-cursor-label="Sign up">
        I&rsquo;m interested <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens a Google Form in a new tab)</span>
      </a>
    </Magnetic>
  )
}
