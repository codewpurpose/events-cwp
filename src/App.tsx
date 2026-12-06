import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { ROUTES } from '@/lib/routes'
import { Layout } from '@/ui/Layout'

// Each page loads on demand, so a visitor only downloads the effects that page uses.
const HomePage = lazy(() => import('@/pages/HomePage'))
const EventsPage = lazy(() => import('@/pages/EventsPage'))
const HackathonPage = lazy(() => import('@/pages/HackathonPage'))
const GalleryPage = lazy(() => import('@/pages/GalleryPage'))
const CommunityPage = lazy(() => import('@/pages/CommunityPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path={ROUTES.events} element={<EventsPage />} />
          <Route path={ROUTES.hackathon} element={<HackathonPage />} />
          <Route path={ROUTES.gallery} element={<GalleryPage />} />
          <Route path={ROUTES.community} element={<CommunityPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
