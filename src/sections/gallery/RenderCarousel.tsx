import CircularGallery from '@/components/bits/CircularGallery'
import { EXHIBITS } from '@/data/exhibits'
import { RENDERS, renderSrc } from '@/lib/renders'

const ITEMS = EXHIBITS.map((exhibit) => ({
  image: renderSrc(exhibit.render),
  text: exhibit.placard,
  alt: RENDERS[exhibit.render].alt,
}))

/** The exhibits on a curved WebGL wall you can drag or scroll through. Loaded on demand. */
export default function RenderCarousel() {
  return (
    <div className="h-[30rem] w-full">
      <CircularGallery
        items={ITEMS}
        bend={2}
        textColor="#15120c"
        font='600 26px "Archivo Variable"'
        borderRadius={0.04}
        itemAspect={0.8}
        scrollEase={0.05}
        autoScroll={0.6}
        showTitles
      />
    </div>
  )
}
