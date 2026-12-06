'use client'

import Link from 'next/link'
import { ROUTES } from '@/lib/routes'
import { PageHero } from '@/ui/PageHero'

export default function NotFoundPage() {
  return (
    <>
      <PageHero label="404" title="Nothing here" description="This page doesn't exist. Let's get you back somewhere useful.">
        <Link href={ROUTES.home} className="cb-pill cb-pill-ink">
          Back home
        </Link>
        <Link href={ROUTES.events} className="cb-pill cb-pill-line">
          Upcoming events
        </Link>
      </PageHero>
    </>
  )
}
