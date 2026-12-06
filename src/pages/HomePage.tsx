import { formatEventDate, useEvents } from '@/lib/events'
import { findHackathon } from '@/lib/hackathon'
import { DiscordCta } from '@/sections/DiscordCta'
import { Agenda } from '@/sections/home/Agenda'
import { HomeHero } from '@/sections/home/HomeHero'
import { Languages } from '@/sections/home/Languages'
import { Statement } from '@/sections/home/Statement'
import { StillsStrip } from '@/sections/home/StillsStrip'

/** The front door: the hackathon in a 0/1 field, then the facts, the steps and every page. */
export default function HomePage() {
  const { events } = useEvents()
  const hackathon = findHackathon(events)
  const dateLine = hackathon?.start ? formatEventDate(hackathon) : null

  return (
    <>
      <title>CWP Events · CodeWithPurpose</title>
      <HomeHero dateLine={dateLine} />
      <Statement />
      <StillsStrip />
      <Languages />
      <Agenda dateLine={dateLine} />
      <DiscordCta />
    </>
  )
}
