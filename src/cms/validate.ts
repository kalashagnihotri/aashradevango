import cinematicPhotos from '../../cinematic-homepage/config/photos.json'
import { visibleGalleryCards } from './cinematic-gallery'
import { maxGalleryCards } from '../../cinematic-homepage/scripts/gallery.mjs'
import { illustrationByUrl, logoOptions } from '@/content/assets'
import { contrastRatio, isHexColor } from './color'
import { homepageVisibilityError, isPublicPage } from './page-visibility'
import {
  bundledImages, contentsNavigationModes, defaultTheme, densities, imageCrops, interiorLayouts, motionPresets, sectionKinds, sectionVariants,
  type CinematicGallery, type ImageData, type PageData, type SectionData, type SiteData, type Theme,
} from './types'

export class ContentError extends Error {}
type Obj = Record<string, unknown>
function object(value: unknown): Obj {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ContentError('Expected a record.')
  return value as Obj
}
function words(value: unknown, name: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) {
    throw new ContentError(`Check the ${name} field (maximum ${max} characters).`)
  }
  return value.trim()
}
function optional(value: unknown, name: string, max: number) {
  return value == null || value === '' ? undefined : words(value, name, max)
}
function options<T extends string>(value: unknown, allowed: readonly T[], name: string): T {
  if (!allowed.includes(value as T)) throw new ContentError(`Choose a supported ${name}.`)
  return value as T
}
function bounded(value: unknown, fallback:number, min:number, max:number, name:string) {
  const v = value ?? fallback
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new ContentError(`Check the ${name} range.`)
  return v
}
function list(value: unknown, max: number, name: string) {
  if (!Array.isArray(value) || value.length > max) throw new ContentError(`Check the ${name} list (maximum ${max}).`)
  return value
}
export function safePath(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 180 && (value === '/' ||
    /^\/[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(value) && !/^\/(?:api|admin|_next|images|media)(?:\/|$)/.test(value))
}
export function safeLink(value: unknown): value is string {
  if (safePath(value)) return true
  if (typeof value !== 'string' || value.length > 500 || /[\s\\\u0000-\u001f]/.test(value)) return false
  try {
    const url = new URL(value)
    return /^https:\/\//i.test(value) && url.protocol === 'https:' && !!url.hostname && !url.username && !url.password
  } catch { return false }
}
function link(value: unknown) {
  if (!safeLink(value)) throw new ContentError('Use a site path or an HTTPS link without credentials.')
  return value
}
export function validateTheme(input: unknown, enforceContrast = true): Theme {
  const t = object(input)
  const color = (value: unknown) => {
    if (!isHexColor(value)) throw new ContentError('Use six-digit hex colors.')
    return value.toLowerCase()
  }
  const surface = color(t.surface), ink = color(t.ink), accent = color(t.accent)
  if (enforceContrast && [[ink,surface],[accent,surface],[accent,'#ffffff']].some(([a,b]) => contrastRatio(a,b) < 4.5))
    throw new ContentError('Text, links and primary buttons require a contrast ratio of 4.5 to 1.')
  const bodySize = t.bodySize
  if (typeof bodySize !== 'number' || !Number.isInteger(bodySize) || bodySize < 17 || bodySize > 22) throw new ContentError('Body size must be 17–22 pixels.')
  return {
    palette: options(t.palette, ['forest','clay','ink'] as const, 'palette'),
    font: options(t.font, ['editorial','humanist'] as const, 'font'),
    density: options(t.density, densities, 'density'),
    motion: options(t.motion, ['off','low','standard'] as const, 'motion setting'),
    bodySize, accent, ink, surface,
    headingScale:bounded(t.headingScale,1,0.95,1.15,'heading scale'),
    headingWeight:bounded(t.headingWeight,500,400,700,'heading weight'),
    motionDuration:bounded(t.motionDuration,350,150,800,'motion duration'),
  }
}

const uploadPrefix = '/api/media/file/'
function imageData(source: Obj, preview: boolean, snapshot: boolean): ImageData {
  const crop = (d:Obj) => ({
    focalX:bounded(d.focalX,0.5,0,1,'horizontal focal point'),
    focalY:bounded(d.focalY,0.5,0,1,'vertical focal point'),
  })
  const imageCrop = source.imageCrop ? options(source.imageCrop,imageCrops,'image crop') : undefined
  if (source.asset) {
    const media = object(source.asset)
    if (media.status === 'withdrawn' || (!preview && media.status !== 'approved')) throw new ContentError('Replace or remove the unapproved or withdrawn image.')
    const filename = words(media.filename, 'filename', 100)
    if (!/^[a-f\d-]{36}\.webp$/.test(filename)) throw new ContentError('Invalid image file.')
    const caption = optional(media.caption, 'caption', 400)
    return {
      ...crop(media), image: uploadPrefix + filename, imageCrop,
      imageAlt: words(media.alt, 'image description', 240),
      imageCaption: media.provenance === 'illustration'
        ? ['Concept illustration.', caption].filter(Boolean).join(' ')
        : caption,
    }
  }
  if (!source.image) return {}
  const image = words(source.image, 'image', 180)
  if (!bundledImages.includes(image) && !(snapshot && /^\/api\/media\/file\/[a-f\d-]{36}\.webp$/.test(image))) {
    throw new ContentError('Choose a listed image or a media library asset.')
  }
  const concept = illustrationByUrl.get(image)
  // Previously published uploads used this caption verbatim when no extra caption was supplied.
  const legacyCaption = 'Concept illustration. '
  const imageCaption = snapshot && image.startsWith(uploadPrefix) && source.imageCaption === legacyCaption
    ? legacyCaption : optional(source.imageCaption, 'caption', 440)
  return { ...crop(source), image, imageCrop, imageAlt: optional(source.imageAlt, 'image description', 240) ?? concept?.alt, imageCaption }
}

function videoData(source:Obj, preview:boolean, snapshot:boolean) {
  if (!source.videoAsset && !source.video) return {}
  let video:string
  let transcript:unknown
  let caption:unknown
  if (source.videoAsset) {
    const m = object(source.videoAsset)
    if (m.status === 'withdrawn' || (!preview && m.status !== 'approved')) throw new ContentError('Use a reviewed video.')
    video = uploadPrefix + words(m.filename,'video filename',100)
    transcript = m.transcript
    caption = m.caption
  } else {
    if (!snapshot) throw new ContentError('Choose a media library video.')
    video = words(source.video,'video',180)
    transcript = source.videoTranscript
    caption = source.videoCaption
  }
  if (!/^\/api\/media\/file\/[a-f\d-]{36}\.mp4$/.test(video)) throw new ContentError('Choose an MP4 file for video.')
  return {video, videoTranscript:words(transcript,'video transcript',8000), videoCaption:optional(caption,'video caption',400)}
}
function action(input:unknown) {
  if (!input) return undefined
  const a = object(input)
  if (!a.href && !a.label) return undefined
  return { href:link(a.href), label:words(a.label,'button label',100) }
}
export function readHeaderAction(input:unknown): SiteData['headerAction'] {
  if (input == null) return
  const config = object(input)
  if (config.enabled === false) return {enabled:false}
  return action(config)
}
function section(input: unknown, preview: boolean, snapshot: boolean): SectionData {
  const s = object(input)
  if (s.schemaVersion != null && s.schemaVersion !== 1) throw new ContentError('Unsupported section schema.')
  const href = s.href ? link(s.href) : undefined
  if (href && !s.label) throw new ContentError('Add a label for the section link.')
  return {
    id: optional(s.id, 'section identifier', 100), kind: options(s.kind, sectionKinds, 'section type'),
    title: words(s.title, 'section title', 220), body: optional(s.body, 'section text', 8000),
    href, label: optional(s.label, 'link label', 100), ...imageData(s, preview, snapshot), ...videoData(s,preview,snapshot),
    variant: s.variant ? options(s.variant, sectionVariants, 'section layout') : undefined,
    motionPreset: s.motionPreset ? options(s.motionPreset,motionPresets,'animation preset') : undefined,
    motionDuration: s.motionDuration == null ? undefined : bounded(s.motionDuration,650,150,800,'section animation duration'),
    density: s.density ? options(s.density, densities, 'section spacing') : undefined,
    mobileDensity: s.mobileDensity ? options(s.mobileDensity, densities, 'mobile spacing') : undefined,
    alignment: s.alignment ? options(s.alignment, ['start','center'] as const, 'alignment') : undefined,
    surface: s.surface ? options(s.surface, ['paper','mist','forest'] as const, 'section surface') : undefined,
    items: list(s.items ?? [], 40, 'section entries').map(raw => {
      const item = object(raw)
      return { title: words(item.title, 'entry title', 220), body: optional(item.body, 'entry text', 8000) ?? '', href: item.href ? link(item.href) : undefined, ...imageData(item,preview,snapshot) }
    }),
  }
}
export function cleanPage(input: unknown, preview = false, snapshot = false): PageData {
  const p = object(input)
  if (!safePath(p.path)) throw new ContentError('Use a lowercase public page path.')
  if (p.hidden != null && typeof p.hidden !== 'boolean') throw new ContentError('Choose a valid page visibility.')
  const hidden = p.hidden === true
  if (hidden && p.path === '/') throw new ContentError(homepageVisibilityError)
  const sections = list(p.sections ?? [], 24, 'page sections').map(raw => {
    const item = section(raw, preview || hidden, snapshot)
    return object(raw).visible === false ? null : item
  }).filter((s): s is SectionData => s !== null)
  const ids = sections.map(s => s.id).filter(Boolean)
  if (new Set(ids).size !== ids.length) throw new ContentError('Section identifiers must be unique within a page.')
  return {
    path: p.path, ...(hidden ? { hidden: true as const } : {}), title: words(p.title, 'page title', 220), intro: words(p.intro, 'introduction', 3000),
    eyebrow: optional(p.eyebrow, 'eyebrow', 140), description: optional(p.description, 'description', 400),
    breadcrumbLabel: optional(p.breadcrumbLabel, 'navigation label', 70),
    interiorLayout: p.interiorLayout ? options(p.interiorLayout,interiorLayouts.map(layout=>layout.value),'page layout') : undefined,
    contentsNavigation: p.contentsNavigation ? options(p.contentsNavigation,contentsNavigationModes,'section index visibility') : undefined,
    ...imageData(p, preview || hidden, snapshot), heroVariant:p.heroVariant ? options(p.heroVariant,['threshold','landscape'] as const,'hero layout') : undefined, heroPrimary:action(p.heroPrimary), heroSecondary:action(p.heroSecondary), sections,
  }
}
export function cleanCinematicGallery(input: unknown, preview: boolean, snapshot = false): CinematicGallery | undefined {
  if (input == null) return undefined
  const gallery = object(input)
  const cards = list(gallery.cards ?? [], maxGalleryCards, 'homepage photo cards').map(raw => {
    const card = object(raw)
    const title = words(card.title, 'card title', 100)
    const description = words(card.description, 'card description', 1200)
    const id = typeof card.id === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(card.id) ? card.id : undefined
    if (card.enabled === false) return {id,title,description,enabled:false}
    const media = imageData(card, preview, snapshot)
    if (media.image) return { title, description, ...media, id }
    const photo = options(card.photo, cinematicPhotos.map(item => item.key), 'card photograph')
    return { title, description, photo, id }
  })
  const count = gallery.count == null ? undefined : bounded(gallery.count, 4, 0, maxGalleryCards, 'card count')
  const available = cards.length ? cards.filter(card => card.enabled !== false).length : cinematicPhotos.length - 1
  if (count !== undefined && (!Number.isInteger(count) || count > available)) {
    throw new ContentError('The card count must be a whole number within the available photo cards.')
  }
  if (count !== undefined || cards.length) return { count, cards }
}

export function readNavigation(value: unknown): SiteData['navigation'] {
  return list(value, 16, 'navigation').map(raw => {
    const n = object(raw)
    return { label: words(n.label, 'navigation label', 80), href: link(n.href) }
  })
}

export function cleanSite(pageInputs: unknown[], settings: unknown, preview = false, snapshot = false): SiteData {
  const cfg = object(settings)
  const pages = pageInputs.map(raw => cleanPage(raw, preview, snapshot)).sort((a,b) => a.path.localeCompare(b.path, 'en'))
  const paths = new Set(pages.map(p => p.path))
  if (!paths.has('/') || paths.size !== pages.length) throw new ContentError('Include one home page and unique page paths.')
  const navigation = readNavigation(cfg.navigation)
  const footerGroups = cfg.footerGroups && list(cfg.footerGroups,4,'footer groups').length ? list(cfg.footerGroups,4,'footer groups').map(raw => {
    const group = object(raw)
    const links = list(group.links,10,'footer links').map(entry => {
      const item = object(entry)
      return {label:words(item.label,'footer link label',80),href:link(item.href)}
    })
    if (!links.length) throw new ContentError('Add a link to each footer group.')
    return {title:words(group.title,'footer group title',80),links}
  }) : undefined
  const headerAction = readHeaderAction(cfg.headerAction)
  const urls = [...navigation.map(n => n.href), headerAction && 'href' in headerAction ? headerAction.href : undefined,
    ...(footerGroups?.flatMap(g=>g.links.map(n=>n.href)) ?? []), ...pages.flatMap(p => [p.heroPrimary?.href,p.heroSecondary?.href]), ...pages.flatMap(p => p.sections.flatMap(s => [s.href, ...s.items?.map(i => i.href) ?? []]))]
  for (const url of urls) {
    if (url?.startsWith('/') && !paths.has(url)) throw new ContentError(`The link to ${url} needs a matching page.`)
  }
  const logo = cfg.logo ? words(cfg.logo, 'logo', 160) : undefined
  if (logo && !logoOptions.some(option => option.value === logo)) throw new ContentError('Choose an approved logo.')
  const cinematicStudio = cfg.cinematicStudio as SiteData['cinematicStudio'] | null
  for (const action of Object.values(cinematicStudio?.actions ?? {})) {
    if (!action?.hidden && action?.href?.startsWith('/') && !paths.has(action.href)) {
      throw new ContentError(`The homepage link to ${action.href} needs a matching page.`)
    }
  }
  return { pages, theme: validateTheme(cfg.theme ?? defaultTheme), navigation, footer: words(cfg.footer, 'footer', 600), logo, footerGroups,
    cinematicGallery: cleanCinematicGallery(cfg.cinematicGallery, preview, snapshot), cinematicStudio: cinematicStudio ?? undefined, headerAction }
}
export function referencedFiles(site: SiteData) {
  const pageMedia = site.pages.filter(isPublicPage).flatMap(page => [page.image, ...page.sections.flatMap(section => [section.image, section.video, ...(section.items?.map(item => item.image) ?? [])])])
  const gallery = site.cinematicGallery
  const cardMedia = visibleGalleryCards(gallery?.cards ?? [], gallery?.count).map(card => card.image)
  const sceneMedia = Object.values(site.cinematicStudio?.photos ?? {}).map(photo => photo?.image)
  return new Set([...pageMedia, ...cardMedia, ...sceneMedia].filter((src): src is string => !!src?.startsWith(uploadPrefix)).map(src => src.slice(uploadPrefix.length)))
}
