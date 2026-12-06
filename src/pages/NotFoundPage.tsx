import { Link } from 'react-router'
import { ROUTES } from '@/lib/routes'
import { PageHero } from '@/ui/PageHero'

export default function NotFoundPage() {
  return (
    <>
      <title>Page not found · CWP Events</title>
      <PageHero label="404" title="Nothing here" description="This page doesn't exist. Let's get you back somewhere useful.">
        <Link to={ROUTES.home} className="cb-pill cb-pill-ink">
          Back home
        </Link>
        <Link to={ROUTES.events} className="cb-pill cb-pill-line">
          Upcoming events
        </Link>
      </PageHero>
    </>
  )
}
