import { bundledImages, densities, imageCrops, motionPresets, sectionKinds, sectionVariants, type ContentsNavigation, type InteriorLayout } from './types'
import { cleanPage, safeLink } from './validate'

type Choice<T extends readonly string[]> = T[number] | null
export type StudioMedia = {
  id: number | string
  alt: string
  filename: string
  caption?: string
  transcript?: string
  provenance?: string
  status?: string
  mimeType?: string
  focalX?: number
  focalY?: number
}
export type StudioImage = {
  asset?: StudioMedia | number | string | null
  image?: string | null
  imageAlt?: string | null
  imageCaption?: string | null
  imageCrop?: Choice<typeof imageCrops>
  focalX?: number | null
  focalY?: number | null
}
export type StudioItem = StudioImage & { id: string; title: string; body?: string | null; href?: string | null }
export type StudioSection = StudioImage & {
  id: string
  kind: typeof sectionKinds[number]
  title: string
  body?: string | null
  href?: string | null
  label?: string | null
  visible?: boolean | null
  items: StudioItem[]
  videoAsset?: StudioMedia | number | string | null
  variant?: Choice<typeof sectionVariants>
  alignment?: 'start' | 'center' | null
  surface?: 'paper' | 'mist' | 'forest' | null
  density?: Choice<typeof densities>
  mobileDensity?: Choice<typeof densities>
  motionPreset?: Choice<typeof motionPresets>
  motionDuration?: number | null
  schemaVersion?: number
}
export type StudioAction = { label?: string | null; href?: string | null }
export type StudioDraft = StudioImage & {
  path: string
  hidden?: boolean
  title: string
  intro: string
  eyebrow?: string | null
  description?: string | null
  breadcrumbLabel?: string | null
  interiorLayout?: InteriorLayout | null
  contentsNavigation?: ContentsNavigation | null
  heroVariant?: 'threshold' | 'landscape' | null
  heroPrimary?: StudioAction | null
  heroSecondary?: StudioAction | null
  sections: StudioSection[]
}
export type StudioDocument = { id: string; revision: number; updatedAt?: string; data: StudioDraft }
export type StudioSummary = {
  id: string
  path: string
  title: string
  updatedAt?: string
  image?: string
  live: boolean
  released: boolean
  status: 'Published' | 'Draft changes' | 'Unpublished' | 'Hidden' | 'Hide on publish' | 'Show on publish'
}

export function pageVisibilityStatus(hidden: boolean | undefined, live: boolean, released: boolean): StudioSummary['status'] | undefined {
  if (hidden) return live ? 'Hide on publish' : 'Hidden'
  if (released && !live) return 'Show on publish'
}

export const sectionLibrary = {
  editorial: ['Editorial', 'An article with an optional photograph and link.'],
  links: ['Links', 'Related pages and supporting resources.'],
  faq: ['Frequently asked questions', 'Expandable questions and answers.'],
  gallery: ['Gallery', 'Photographs with titles and descriptions.'],
  shelter: ['Shelter story', 'A narrative section with the site’s shelter photograph.'],
  pathways: ['Pathways', 'Prominent links with short descriptions.'],
  care: ['Care', 'An introduction alongside a list of topics.'],
  notice: ['Notice', 'A short update in a highlighted section.'],
  steps: ['Steps', 'A numbered sequence of actions or instructions.'],
  stories: ['Stories', 'Story summaries with optional links.'],
  participation: ['Participation', 'Ways to participate, with an optional photograph.'],
  trust: ['Trust', 'Foundation information and supporting links.'],
  closing: ['Closing call to action', 'A closing message with one or more buttons.'],
} satisfies Record<StudioSection['kind'], [string,string]>

const draftFields = {
  title: 'Page heading', intro: 'Introduction', eyebrow: 'Text above heading', description: 'Search description',
  hidden: 'Page visibility',
  breadcrumbLabel:'Short navigation label',interiorLayout:'Page layout',contentsNavigation:'On-this-page links',
  heroVariant: 'Header layout', heroPrimary: 'Main header button', heroSecondary: 'Secondary header button',
  asset: 'Header media', image: 'Header image', imageAlt: 'Header image description', imageCaption: 'Header caption',
  imageCrop: 'Header crop', focalX: 'Horizontal focal point', focalY: 'Vertical focal point', sections: 'Page sections',
} satisfies Record<Exclude<keyof StudioDraft, 'path'>, string>

type DraftField = keyof typeof draftFields
function equal(a: unknown, b: unknown) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
}

export function changes(base: StudioDraft, local: StudioDraft) {
  return (Object.keys(draftFields) as DraftField[]).filter(key => !equal(base[key], local[key]))
}

export function compareChanges(base: StudioDraft, local: StudioDraft, remote: StudioDraft) {
  return changes(base, local).map(key => ({
    key, label: draftFields[key], overlap: !equal(base[key], remote[key]) && !equal(local[key], remote[key]),
  }))
}

export function reapplyChanges(base: StudioDraft, local: StudioDraft, remote: StudioDraft) {
  return { ...remote, ...Object.fromEntries(changes(base, local).map(key => [key, local[key]])) }
}

export function sectionChanges(base: StudioSection[], draft: StudioSection[]) {
  const labels: Partial<Record<keyof StudioSection,string>> = {
    kind:'type',title:'heading',body:'text',href:'link destination',label:'link label',visible:'visibility',items:'entries',
    asset:'library image',image:'bundled image',imageAlt:'image description',imageCaption:'image caption',imageCrop:'crop',
    focalX:'horizontal focal point',focalY:'vertical focal point',videoAsset:'video',variant:'layout',alignment:'alignment',
    surface:'background',density:'desktop spacing',mobileDensity:'phone spacing',motionPreset:'motion',motionDuration:'duration',
  }
  const notes = draft.flatMap(section => {
    const old = base.find(item => item.id === section.id)
    if (!old) return [section.title + ' · Added']
    const fields = (Object.keys(labels) as (keyof StudioSection)[])
      .filter(field => !equal(old[field],section[field])).map(field => labels[field])
    if (!fields.length) return []
    return [section.title + ' · Changed ' + fields.join(', ')]
  })
  for (const old of base) {
    if (!draft.some(section => section.id === old.id)) notes.push(old.title + ' · Removed')
  }
  const from = base.filter(old => draft.some(section => section.id === old.id)).map(section => section.id)
  const to = draft.filter(section => base.some(old => old.id === section.id)).map(section => section.id)
  if (!equal(from,to)) notes.push('Section order changed')
  return notes.join(' / ') || 'No section changes'
}

function mediaID(asset: StudioImage['asset']) {
  return typeof asset === 'object' ? asset?.id ?? null : asset
}

function serializeImage<T extends StudioImage>(image: T) {
  return { ...image, asset: mediaID(image.asset) }
}

export function writeChanges(base: StudioDraft, draft: StudioDraft, revision: number) {
  const update = serializeImage(draft)
  return {
    revision, ...Object.fromEntries(changes(base,draft).map(key => [
      key,
      key === 'sections'
        ? draft.sections.map(section => ({...serializeImage(section), videoAsset: mediaID(section.videoAsset), items:section.items.map(serializeImage)}))
        : update[key],
    ])),
  }
}

export function studioMedia(input: unknown): StudioMedia | undefined {
  if (!input || typeof input !== 'object') return
  const m = input as StudioMedia
  if (typeof m.id !== 'string' && typeof m.id !== 'number') return
  if (typeof m.filename !== 'string') return
  const { id, alt, filename, caption, transcript, provenance, status, mimeType, focalX, focalY } = m
  return { id, alt, filename, caption, transcript, provenance, status, mimeType, focalX, focalY }
}

function readMedia(asset: StudioImage['asset']) {
  return typeof asset === 'object' && asset ? studioMedia(asset) : asset
}

function readImage({asset,image,imageAlt,imageCaption,imageCrop,focalX,focalY}: StudioImage): StudioImage {
  return { asset: readMedia(asset), image, imageAlt, imageCaption, imageCrop, focalX, focalY }
}

export function readStudioDocument(input: unknown): StudioDocument {
  const { id, revision, updatedAt, path, hidden, title, intro, eyebrow, description, breadcrumbLabel, interiorLayout, contentsNavigation, heroVariant, heroPrimary, heroSecondary, sections, ...image }
    = input as StudioDraft & { id: number | string; revision?: number; updatedAt?: string }
  const readAction = (value: StudioAction | null | undefined) => value ? { label:value.label, href:value.href } : null
  return {
    id: String(id), revision: Number(revision ?? 0), updatedAt,
    data: {
      path, hidden: hidden === true, title, intro, eyebrow, description, breadcrumbLabel, interiorLayout, contentsNavigation, heroVariant,
      heroPrimary:readAction(heroPrimary), heroSecondary:readAction(heroSecondary),
      ...readImage(image),
      sections: (sections ?? []).map(({ id, kind, title, body, href, label, visible, items, videoAsset, variant, alignment, surface, density, mobileDensity, motionPreset, motionDuration, schemaVersion, ...sectionImage }, index) => ({
        id: id ?? 'section-' + index, kind, title, body, href, label, visible, ...readImage(sectionImage), videoAsset:readMedia(videoAsset),
        variant, alignment, surface, density, mobileDensity, motionPreset, motionDuration, schemaVersion,
        items: (items ?? []).map(({ id, title, body, href, ...itemImage }, itemIndex) => ({
          id: id ?? 'item-' + itemIndex, title, body, href, ...readImage(itemImage),
        })),
      })),
    },
  }
}

export function studioImageUrl(source: StudioImage): string | undefined {
  if (typeof source.asset === 'object' && source.asset && source.asset.status !== 'withdrawn'
    && /^[a-f0-9-]{36}\.webp$/.test(source.asset.filename)) return '/api/media/file/' + source.asset.filename
  return bundledImages.includes(source.image ?? '') ? source.image ?? undefined : undefined
}

export function validateStudioDraft(draft: StudioDraft, sections: Pick<StudioSummary,'path'>[]) {
  try {
    const page = cleanPage(draft, true)
    const links = [page.heroPrimary?.href, page.heroSecondary?.href, ...page.sections.flatMap(s => [s.href, ...(s.items ?? []).map(item => item.href)])]
    const broken = links.find(url => url?.startsWith('/') && !sections.some(item => item.path === url))
    if (broken) return 'Choose an existing page for the link to ' + broken + '.'
    return ''
  } catch (error) {
    return error instanceof Error ? error.message : 'Check the page fields.'
  }
}

export function linkProblem(path: string, pages: Pick<StudioSummary,'path'>[]) {
  if (!path) return ''
  if (!safeLink(path)) return 'Enter a site path or an HTTPS address.'
  if (path.startsWith('/') && !pages.some(page => page.path === path)) return 'Choose an existing site page.'
  return ''
}

export function newRowID() {
  return crypto.randomUUID().replaceAll('-', '').slice(0, 24)
}
