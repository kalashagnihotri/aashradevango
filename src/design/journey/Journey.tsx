import Image from 'next/image'
import { ArrowDown } from 'lucide-react'
import { Action, Contours, Foundation, InvitationLinks } from '../Elements'
import { Branch } from '../atlas/Branch'
import { Care } from '../atlas/Care'
import { Gallery } from '../atlas/Gallery'
import { Threshold } from '../atlas/Threshold'
import { ChapterMenu } from '../ChapterMenu'
import { JourneyMotion } from './JourneyMotion'

const root = '/assets/aashrayalaya'
const chapters = [
  { href: '#purpose', label: 'Our purpose' },
  { href: '#shelter', label: 'The Shelter' },
  { href: '#care', label: 'Care' },
  { href: '#life', label: 'Daily life' },
  { href: '#invitation', label: 'Get involved' },
]

export function Journey() {
  return <JourneyMotion>
    <a href="#content" className="concept-skip">Skip to content</a>
    <header className="concept-header journey-header">
      <a className="concept-brand" href="/" aria-label="Aashrayalaya Seva Foundation, current homepage">
        <Image src={`${root}/brand/logo-horizontal.png`} width={919} height={211} alt="Aashrayalaya Seva Foundation" />
      </a>
      <nav className="concept-nav" aria-label="Homepage chapters">
        {chapters.map(link => <a href={link.href} key={link.href}>{link.label}</a>)}
      </nav>
      <ChapterMenu links={chapters} />
    </header>

    <main id="content" tabIndex={-1}>
      <section className="journey-arrival" aria-labelledby="journey-title">
        <div className="journey-opening">
          <div className="journey-lens">
            <Image src={`${root}/homepage/hero-landscape-crop-1122.webp`} alt="An older woman sits at a timber doorway looking out over wooded foothills." width={1122} height={898} sizes="100vw" preload />
            <div className="journey-lens-veil" />
          </div>
          <div className="journey-opening-copy">
            <p className="journey-opening-location">Mehre, Himachal Pradesh</p>
            <h1 className="journey-opening-title" id="journey-title"><span>A place</span><span>to belong.</span></h1>
            <p className="journey-opening-next">A home begins<br />with a welcome.</p>
          </div>
          <div className="journey-opening-bottom">
            <p>Free elder care and good company in the Himalayan foothills. A home we’re working towards.</p>
            <div className="concept-actions">
              <Action href="/admissions" filled>Explore admissions</Action>
              <Action href="#purpose" down>Follow the story</Action>
            </div>
          </div>
          <p className="journey-opening-caption">Concept illustration</p>
        </div>
      </section>

      <Branch />
      <Threshold />
      <Care />
      <Gallery />

      <section className="journey-invitation" id="invitation" aria-labelledby="journey-invitation-title">
        <Contours className="journey-invitation-contours" />
        <div>
          <h2 id="journey-invitation-title">Together, we<br />make it possible.</h2>
          <a href="#content" className="journey-return">Back to the beginning <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
        <InvitationLinks />
      </section>
    </main>
    <Foundation concept="journey" />
  </JourneyMotion>
}
