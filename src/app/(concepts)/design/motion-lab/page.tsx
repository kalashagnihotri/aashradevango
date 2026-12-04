import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Branch } from '@/design/atlas/Branch'
import { Threshold } from '@/design/atlas/Threshold'
import { Gallery } from '@/design/atlas/Gallery'
import { JourneyMotion } from '@/design/journey/JourneyMotion'
import '../journey/journey.css'
import '@/design/atlas/atlas.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Motion Lab', robots: { index: false, follow: false } }

export default function MotionLab() {
  if (process.env.LOCAL_DEMO !== 'true') notFound()
  return <JourneyMotion>
    <header className="atlas-lab">
      <h1>Motion Lab</h1>
      <nav aria-label="Experiments">
        <a href="#purpose">Botanical assembly</a>
        <a href="#shelter">The Shelter</a>
        <a href="#life">Photographic collage</a>
        <a href="/design/journey">Homepage preview</a>
      </nav>
    </header>
    <main><Branch /><Threshold /><Gallery /></main>
  </JourneyMotion>
}
