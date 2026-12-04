import Image from 'next/image'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { ChapterMenu } from './ChapterMenu'

const root = '/assets/aashrayalaya'

export type Concept = 'threshold' | 'courtyard' | 'journey'

export const images = {
  arrival: { id: 'homepage/hero-portrait-1122', width: 1122, height: 1402, alt: 'An older woman in a green shawl sits by a timber doorway overlooking wooded hills.' },
  courtyard: { id: 'alternatives/hero-alternative-03-1122', width: 1122, height: 1402, alt: 'An older woman in a woven shawl enjoys the daylight on a timber veranda.' },
  landscape: { id: 'alternatives/foothills-haze-763', width: 763, height: 429, alt: 'Layers of wooded Himalayan foothills in the evening light.' },
  connection: { id: 'homepage/human-connection-304', width: 304, height: 202, alt: 'Two women smile together while sitting outside.' },
  tea: { id: 'life/tea-and-conversation-590', width: 590, height: 393, alt: 'Three older people sit outside talking over tea.' },
  garden: { id: 'life/friends-in-the-garden-404', width: 404, height: 269, alt: 'Friends share a laugh among garden plants.' },
  veranda: { id: 'care/living-courtyard-311', width: 311, height: 207, alt: 'A concept courtyard with a covered walkway and garden.' },
}

export function Photo({ file, className, caption = 'Concept illustration', priority = false, sizes }: {
  file: typeof images[keyof typeof images]
  className?: string
  caption?: string
  priority?: boolean
  sizes: string
}) {
  return <figure className={className}>
    <div className="concept-photo-window">
      <Image src={`${root}/${file.id}.webp`} alt={file.alt} width={file.width} height={file.height} sizes={sizes} preload={priority} unoptimized={file.width <= 590} />
    </div>
    <figcaption>{caption}</figcaption>
  </figure>
}

export function Action({ href, children, filled = false, down = false }: {
  href: string
  children: React.ReactNode
  filled?: boolean
  down?: boolean
}) {
  const Icon = down ? ArrowDown : ArrowRight
  return <a className={filled ? 'concept-action is-filled' : 'concept-action'} href={href}>{children}<Icon size={18} strokeWidth={1.6} aria-hidden="true" /></a>
}

const nav = [
  { href: '#purpose', label: 'Our purpose' },
  { href: '#shelter', label: 'The Shelter' },
  { href: '#life', label: 'Daily life' },
]

export function Header({ concept }: { concept: Concept }) {
  return <header className="concept-header">
    <a className="concept-brand" href="/" aria-label="Aashrayalaya Seva Foundation, current homepage">
      <Image src={`${root}/brand/logo-horizontal.png`} width={919} height={211} alt="Aashrayalaya Seva Foundation" />
    </a>
    <nav aria-label="Homepage chapters" className="concept-nav">
      {nav.map(item => <a href={item.href} key={item.href}>{item.label}</a>)}
    </nav>
    <div className="concept-header-action"><Action href="#invitation" down filled={concept === 'threshold'}>Get involved</Action></div>
    <ChapterMenu links={[...nav, { href: '#invitation', label: 'Get involved' }]} />
  </header>
}

export const invitations = [
  { href: '/admissions', title: 'Find care', body: 'Read the latest information on admissions and availability.' },
  { href: '/visit', title: 'Plan a visit', body: 'See where we are and check the current visiting arrangements.' },
  { href: '/support', title: 'Support free care', body: 'Learn how charitable support can help make free care possible.' },
  { href: '/get-involved/volunteer', title: 'Give your time', body: 'Explore ways to volunteer as opportunities develop.' },
]

export function InvitationLinks() {
  return <ul className="concept-invitation-links">
    {invitations.map(item => <li key={item.href}><a href={item.href}>
      <span>{item.title}</span>{' '}<span>{item.body}</span><ArrowRight size={24} strokeWidth={1.4} aria-hidden="true" />
    </a></li>)}
  </ul>
}

export function Foundation({ concept }: { concept: Concept }) {
  return <footer className="concept-foundation">
    <div className="concept-closer">
      <Image src={`${root}/brand/logo-emblem.png`} className="concept-emblem" width={180} height={180} alt="" />
      <p>Growing old should never mean growing alone.</p>
    </div>
    <div className="concept-foundation-info">
      <div><strong>Aashrayalaya Seva Foundation</strong><br />Mehre, Barsar<br />Hamirpur, Himachal Pradesh</div>
      <nav aria-label="Foundation information">
        <a href="/about">About the foundation</a>
        <a href="/transparency">Transparency</a>
        <a href="/contact">Contact</a>
        <a href="/privacy">Privacy</a>
      </nav>
      <nav aria-label="Local design review">
        <a href="/">Current homepage</a>
        {concept !== 'journey' && <a href="/design/journey">View Through the Door</a>}
        {concept !== 'threshold' && <a href="/design/threshold">View Threshold concept</a>}
        {concept !== 'courtyard' && <a href="/design/courtyard">View Courtyard concept</a>}
      </nav>
    </div>
  </footer>
}

export function Contours({ className }: { className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 1120 570" fill="none" preserveAspectRatio="xMidYMid slice">
    {Array.from({ length: 19 }, (_, i) => (
      <path key={i} d={`M -70 ${310 + i * 14} C ${90 - i * 5} ${311 - i * 4} ${190 + i * 11} ${510 + i * 5} ${373 + i * 5} ${355 + i * 8} S ${496 + i * 7} ${10 + i * 8} ${704 + i * 4} ${220 + i * 8} S ${955 + i * 5} ${335 + i * 8} 1200 ${158 + i * 14}`} stroke="currentColor" vectorEffect="non-scaling-stroke" />
    ))}
  </svg>
}
