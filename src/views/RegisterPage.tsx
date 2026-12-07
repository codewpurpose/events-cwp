'use client'

import Link from 'next/link'
import { HACKATHON_CHIPS } from '@/lib/hackathon'
import { ROUTES } from '@/lib/routes'
import { SITE } from '@/lib/site'
import { PageHero } from '@/ui/PageHero'
import { RegistrationForm } from '@/sections/register/RegistrationForm'

const NEXT_STEPS = [
  'We save your spot and email you once the date is set.',
  'Join the Discord: that is where the hackathon happens.',
  'Teammates each register too. No team? We can help you find one.',
] as const

/** Hackathon sign-up: the form on the left, a short "what happens next" panel beside it. */
export default function RegisterPage() {
  return (
    <>
      <PageHero
        label="02 / Hackathon · Register"
        title={
          <>
            Save your <em>spot</em>
          </>
        }
        description="A few questions so we can plan the hackathon around the people coming. It takes about two minutes."
        meta={['Date TBA', ...HACKATHON_CHIPS.slice(1, 5)]}
        image="arcade"
        accent="mouse-sea"
        imageLabel="Hackathon sign-up"
      />

      <section aria-label="Registration" className="cb-wrap grid gap-10 pb-16 md:pb-24 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div className="min-w-0">
          {!SITE.registrationUrl && (
            <p className="cb-panel mb-2 bg-sand px-5 py-4 text-[0.95rem] text-soft">
              <span className="cb-caps text-ink">Sign-ups open soon.</span> You can look through the questions now; the form starts saving answers once registration opens.
            </p>
          )}
          <RegistrationForm />
        </div>

        <aside aria-labelledby="next-title" className="lg:sticky lg:top-24 lg:self-start">
          <div className="cb-dark cb-panel bg-night p-6 text-cream md:p-7">
            <p id="next-title" className="cb-label text-leaf">
              What happens next
            </p>
            <ol className="mt-4 grid gap-4">
              {NEXT_STEPS.map((step, index) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-2 text-[0.95rem] leading-[1.5] text-cream/85">
                  <span className="font-mono text-xs text-leaf">{String(index + 1).padStart(2, '0')}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-4 grid gap-1 px-1 text-[0.92rem] text-soft">
            <Link href={`${ROUTES.hackathon}#faq`} className="cb-row-link">
              <span className="cb-row-text inline-block">Questions? Read the FAQ →</span>
            </Link>
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('Hackathon registration')}`} className="cb-row-link">
              <span className="cb-row-text inline-block">Or email {SITE.email}</span>
            </a>
          </div>
        </aside>
      </section>
    </>
  )
}
