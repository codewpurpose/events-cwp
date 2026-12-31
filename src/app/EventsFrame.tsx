'use client'

import { useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react'
import { AnimatePresence } from 'motion/react'
import { StaticRenderContext } from '@/lib/staticRender'
import { Layout } from '@/ui/Layout'
import { StaticLayout } from '@/ui/StaticLayout'

const subscribeToNothing = () => () => undefined

/** Lifts the cover in index.css that hides the still version while the page starts up. */
function InteractiveLayout({ children }: { readonly children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.ready = ''
  }, [])
  return <Layout>{children}</Layout>
}

interface EventsFrameProps {
  /** When the site was built, in ms. The still version uses it as "now". */
  readonly builtAt: number
  readonly children: ReactNode
}

/**
 * The build and hydration render a still version of the page, so its content is in the HTML. The
 * browser then swaps in the interactive Layout, whose entrance, local times and effects all depend
 * on the visitor.
 */
export function EventsFrame({ builtAt, children }: EventsFrameProps) {
  const isInteractive = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  if (isInteractive) return <InteractiveLayout>{children}</InteractiveLayout>
  return (
    <StaticRenderContext value={builtAt}>
      {/* initial={false} makes every motion element inside start in its final, visible state. */}
      <AnimatePresence initial={false}>
        <StaticLayout key="static">{children}</StaticLayout>
      </AnimatePresence>
    </StaticRenderContext>
  )
}
