import { MapPin, House, Footprints, HandHeart, ChevronRight } from 'lucide-react'
import type { EntryData, ImageData, PageData, SectionData, Theme } from '@/cms/types'
import { Shelter } from '@/motion/Shelter'
import { Contours } from './Contours'
import { Faq } from './Interactive'
import { Picture } from './Picture'

export type EditorialAction = { href: string; label: string }

export function Hero({ page, home, admission }: { page: PageData; home: boolean; admission?: EditorialAction }) {
  const standardAdmission = !page.heroPrimary || ['/admissions','/admissions/apply'].includes(page.heroPrimary.href)
  const first = home && standardAdmission ? admission ?? page.heroPrimary ?? {href:'/admissions',label:'Explore admissions'} : page.heroPrimary
  const second = page.heroSecondary ?? (home ? { href: '/about', label: 'Our story' } : undefined)
  return <section className={`intro ${home ? 'home-intro' : 'inner-intro'}${page.image ? ' paired' : ''}`} data-hero={page.heroVariant}>
    <div className="wrap intro-grid">
      <div className="hero-copy">
        {page.eyebrow && <p className="kicker">{home ? <MapPin size={17} aria-hidden="true"/> : <span className="kicker-rule"/>}{page.eyebrow}</p>}
        <h1>{home && page.title === 'A place to belong.' ? <>A place<br/> to <em>belong.</em></> : page.title}</h1>
        <p className="lead">{page.intro}</p>
        {(first || second) && <div className="button-row">
          {first && <a className="primary" href={first.href}>{first.label}</a>}
          {second && <a className="text-link" href={second.href}>{second.label}</a>}
        </div>}
      </div>
      {page.image && <div className="hero-art"><EditorialImage data={page} hero opening={home}/></div>}
    </div>
    {home && <Contours/>}
  </section>
}

function EditorialImage({ data, hero, opening }: { data: ImageData; hero?: boolean; opening?: boolean }) {
  if (!data.image) return null
  return <Picture src={data.image} alt={data.imageAlt} caption={data.imageCaption} crop={data.imageCrop} x={data.focalX} y={data.focalY} hero={hero} opening={opening}/>
}

const icons = [House, Footprints, HandHeart]
function Pathways({ section }: { section: SectionData }) {
  return <nav className="paths" aria-label={section.title}><div className="wrap path-grid">
    {section.items?.filter(item => item.href).map((item, index) => {
      const Icon = icons[index % icons.length]
      return <a href={item.href} key={item.title}>
        <Icon className="path-icon" aria-hidden="true"/>
        <span><strong>{item.title}</strong><span>{item.body}</span></span>
        <ChevronRight size={19} aria-hidden="true"/>
      </a>
    })}
  </div></nav>
}

function EntryList({ entries, ordered }: { entries: EntryData[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul'
  return <List className="item-list">{entries.map((entry, i) => <li key={i}>
    {ordered && <span className="step-index" aria-hidden="true">{i+1}</span>}
    <div>
      <h3>{entry.href ? <a href={entry.href}>{entry.title}</a> : entry.title}</h3>
      {entry.body && <p>{entry.body}</p>}
    </div>
    {entry.href && <ChevronRight aria-hidden="true" size={18}/>}
  </li>)}</List>
}

function Gallery({ entries }: { entries: EntryData[] }) {
  return <ul className="editorial-mosaic" data-motion-art>
    {entries.map((entry, i) => <li key={i}>
      <EditorialImage data={entry}/>
      <h3>{entry.href ? <a href={entry.href}>{entry.title}</a> : entry.title}</h3>
      {entry.body && <p>{entry.body}</p>}
    </li>)}
  </ul>
}

export function Section({ s, theme, admission }: { s: SectionData; theme: Theme; admission?: EditorialAction }) {
  if (s.kind === 'pathways') return <Pathways section={s}/>
  const entries = s.items ?? []
  const picture = s.image && <div className="chapter-art" data-motion-art><EditorialImage data={s}/></div>
  const mainAction = admission && s.href === '/admissions' && ['steps','closing'].includes(s.kind)
    ? admission : s.href && { href:s.href, label:s.label || s.title }
  const heading = <h2 data-motion-heading>{s.title}</h2>
  const summary = s.body && <p>{s.body}</p>
  const link = mainAction && <a className="text-link" href={mainAction.href}>{mainAction.label}</a>
  const copy = <div className="section-copy">{heading}{summary}{link}</div>
  const preset = s.motionPreset ?? (s.kind === 'shelter' ? 'shelterScene' : undefined)
  const motion = preset === 'shelterScene' ? theme.motion : 'off'

  let layout
  switch (s.kind) {
    case 'shelter':
      layout = <>
        <div className="shelter-narrative">{copy}{entries.length > 0 && <ul className="shelter-beats">
          {entries.map((entry, i) => <li key={i}><h3>{entry.title}</h3><p>{entry.body}</p></li>)}
        </ul>}</div>
        <Shelter motion={motion} poster={s.image} alt={s.imageAlt} caption={s.imageCaption}/>
      </>
      break
    case 'gallery':
      layout = entries.length > 0 ? <>{copy}<Gallery entries={entries}/></> : <>{picture}{copy}</>
      break
    case 'care':
      layout = <><div>{copy}{picture}</div>{entries.length > 0 && <EntryList entries={entries}/>}</>
      break
    case 'participation':
      layout = <><div>{copy}{entries.length > 0 && <EntryList entries={entries}/>}</div>{picture}</>
      break
    case 'closing':
      layout = <><div className="section-copy">{heading}{summary}
        <div className="button-row">
          {mainAction && <a className="primary" href={mainAction.href}>{mainAction.label}</a>}
          {entries.filter(entry => entry.href).map(entry => <a className="text-link" key={entry.title} href={entry.href}>{entry.title}</a>)}
        </div></div><Contours/></>
      break
    case 'faq':
      layout = <>{copy}<Faq items={entries}/></>
      break
    default:
      layout = s.kind === 'editorial' && picture
        ? <>{picture}{copy}</>
        : <>{copy}{entries.length > 0 && <EntryList entries={entries} ordered={s.kind === 'steps'}/>}{picture}</>
  }
  return <section
    className={`chapter chapter-${s.kind}${picture ? ' chapter-illustrated' : ''}`}
    data-variant={s.variant} data-align={s.alignment} data-surface={s.surface}
    data-density={s.density} data-mobile-density={s.mobileDensity}
    data-editorial-motion={preset} data-motion-duration={s.motionDuration}
  >
    <div className="wrap chapter-inner">
      {layout}
      {s.video && <div className="editorial-video">
        <video controls preload="none" src={s.video} aria-label={s.videoCaption || s.title}/>
        <details><summary>Video transcript</summary><p>{s.videoTranscript}</p></details>
      </div>}
    </div>
  </section>
}
