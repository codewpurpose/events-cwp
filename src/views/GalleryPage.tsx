'use client'

import { lazy, Suspense, useState } from 'react'
import { Magnetic } from '@/components/Fx'
import { Stagger, StaggerItem } from '@/components/Motion'
import { EXHIBITS } from '@/data/exhibits'
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion'
import { SITE } from '@/lib/site'
import { useIsStaticRender } from '@/lib/staticRender'
import { PageHero } from '@/ui/PageHero'
import { PhotoTile } from '@/ui/PhotoTile'

// WebGL, so it only loads on desktop with motion allowed; everyone else gets the grid below.
const RenderCarousel = lazy(() => import('@/sections/gallery/RenderCarousel'))

function Carousel() {
  const isStatic = useIsStaticRender()
  const [isOn] = useState(() => !isStatic && hasFinePointer() && !prefersReducedMotion())
  if (!isOn) return null
  return (
    <section aria-label="Exhibit wall" className="pb-4">
      <Suspense fallback={<div className="h-[30rem]" />}>
        <RenderCarousel />
      </Suspense>
      <p className="cb-label text-center text-quiet">Drag or scroll the wall</p>
    </section>
  )
}

/** Tag colors cycle so the wall reads as a grid of blocks. */
const TAG_COLORS = ['bg-night text-cream', 'bg-leaf-wash text-moss', 'bg-sand text-ink'] as const

export default function GalleryPage() {
  return (
    <>
      <PageHero
        label="04 / Gallery"
        title="The weird tech wing"
        description="We make short videos about the strangest true stories in computing. These are stills from our 3D scenes."
        meta={[`(${String(EXHIBITS.length).padStart(2, '0')}) Exhibits`, 'From CWP shorts']}
        image="mouse-sea"
        accent="moth"
        imageLabel="The weird tech wing"
      >
        <Magnetic>
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="cb-pill cb-pill-ink">
            Watch the shorts on Instagram<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Magnetic>
      </PageHero>
      <Carousel />
      <section aria-labelledby="exhibits-title" className="cb-wrap pt-8 pb-16 md:pt-12 md:pb-24">
        <h2 id="exhibits-title" className="sr-only">
          Exhibits
        </h2>
        <Stagger as="ul" className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {EXHIBITS.map((exhibit, index) => (
            <StaggerItem as="li" key={exhibit.id} className={`flex flex-col ${index % 3 === 1 ? 'lg:mt-12' : ''}`}>
              <PhotoTile
                render={exhibit.render}
                label={exhibit.placard}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                imageClassName="aspect-[4/5] flex-none"
                tagClassName={TAG_COLORS[index % TAG_COLORS.length]}
              />
              <div className="pt-4">
                <h3 className="cb-display text-[clamp(1.45rem,2vw,1.75rem)]">{exhibit.headline}</h3>
                <p className="mt-2 text-[0.95rem] leading-[1.55] text-soft">{exhibit.line}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  )
}
