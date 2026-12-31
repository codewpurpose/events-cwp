import { createContext, useContext } from 'react'

/**
 * The build time (ms) while the page is the still version from the static build, or null once the
 * page is interactive. The still version is what search engines and visitors without JavaScript
 * get, so it can't use anything about the visitor: no clock, no time zone, no motion settings.
 */
export const StaticRenderContext = createContext<number | null>(null)

/** The build time in ms while rendering the still version, otherwise null. */
export function useStaticBuildTime(): number | null {
  return useContext(StaticRenderContext)
}

/** True while rendering the still version: show everything in its final state, and don't move. */
export function useIsStaticRender(): boolean {
  return useStaticBuildTime() !== null
}
