import { illustrations } from '@/content/assets'
import type { RenderedCinematicStudio } from './studio-cinematic-model'
export const sectionKinds = ['editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories', 'participation', 'trust', 'closing'] as const
export const motionPresets = ['none','micro','imageReveal','headlineAccent','depth','shelterScene'] as const
export const imageCrops = ['natural','portrait','landscape','square'] as const
export const sectionVariants = ['standard','inset','split','reverse'] as const
export const interiorLayouts = [
  {value:'story',label:'Editorial story'},
  {value:'guide',label:'Practical guide'},
  {value:'directory',label:'Directory'},
  {value:'document',label:'Reading page'},
] as const
export const contentsNavigationModes = ['show','hide'] as const
export type InteriorLayout = typeof interiorLayouts[number]['value']
export type ContentsNavigation = typeof contentsNavigationModes[number]
export type MotionPreset = typeof motionPresets[number]
export type ImageCrop = typeof imageCrops[number]
export const densities = ['compact', 'normal', 'airy'] as const
export type Density = typeof densities[number]

export interface ImageData {
  image?: string
  imageAlt?: string
  imageCaption?: string
  focalX?: number
  focalY?: number
  imageCrop?: ImageCrop
}
export interface EntryData extends ImageData {
  title: string
  body: string
  href?: string
}
export interface SectionData extends ImageData {
  id?: string
  kind: string
  title: string
  body?: string
  href?: string
  label?: string
  video?: string
  videoTranscript?: string
  videoCaption?: string
  items?: EntryData[]
  motionPreset?: MotionPreset
  motionDuration?: number
  density?: Density
  variant?: typeof sectionVariants[number]
  alignment?: 'start' | 'center'
  surface?: 'paper' | 'mist' | 'forest'
  mobileDensity?: Density
}

export interface PageData extends ImageData {
  path: string
  hidden?: true
  title: string
  intro: string
  eyebrow?: string
  description?: string
  breadcrumbLabel?: string
  interiorLayout?: InteriorLayout
  contentsNavigation?: ContentsNavigation
  heroVariant?: 'threshold' | 'landscape'
  heroPrimary?: { href:string; label:string }
  heroSecondary?: { href:string; label:string }
  sections: SectionData[]
}

export interface Theme {
  headingScale: number
  headingWeight: number
  motionDuration: number
  palette: 'forest' | 'clay' | 'ink'
  font: 'editorial' | 'humanist'
  density: Density
  bodySize: number
  accent: string
  surface: string
  ink: string
  motion: 'off' | 'low' | 'standard'
}

export interface CinematicCard extends ImageData {
  id?: string
  enabled?: boolean
  title: string
  description: string
  photo?: string
}

export interface CinematicGallery {
  count?: number
  cards: CinematicCard[]
}

export interface SiteData {
  pages: PageData[]
  theme: Theme
  navigation: { label: string; href: string }[]
  headerAction?: {label:string;href:string} | {enabled:false}
  footer: string
  footerGroups?: {title:string; links:{label:string;href:string}[]}[]
  logo?: string
  cinematicGallery?: CinematicGallery
  cinematicStudio?: RenderedCinematicStudio
}

export const defaultTheme: Theme = {
  headingScale:1, headingWeight:500, motionDuration:350,
  palette: 'forest', font: 'editorial', density: 'normal', bodySize: 18,
  accent: '#286046', surface: '#fcfaf3', ink: '#202f27', motion: 'low',
}
export const defaultNavigation = [
  { label: 'Our story', href: '/about' },
  { label: 'Care & life', href: '/care' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Get involved', href: '/get-involved' },
]
export const defaultHeaderAction = {label:'Support our work',href:'/support'}
export const defaultFooterGroups = [
  { title:'Foundation', links:[['Our story','/about'],['Our mission','/mission'],['Life at Aashrayalaya','/life'],['Gallery','/gallery'],['Stories & events','/stories']] },
  { title:'Find support', links:[['Care & facilities','/care'],['Admissions','/admissions'],['Visit','/visit'],['FAQs','/faq'],['Contact','/contact']] },
  { title:'Get involved', links:[['Volunteer','/get-involved/volunteer'],['Partnerships','/get-involved/partnership'],['Giving','/support'],['Transparency','/transparency']] },
].map(({title,links}) => ({ title, links:links.map(([label,href]) => ({label,href})) }))
export const bundledImages = [
  ...illustrations.map(asset => asset.default.url),
  '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp',
  '/images/foundation.webp', '/images/emblem.webp',
]
export const defaultFooter = 'Aashrayalaya Seva Foundation · Mehre, Barsar, Hamirpur, Himachal Pradesh'
