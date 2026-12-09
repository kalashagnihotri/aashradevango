import type { SiteData } from './types'

export type ReleaseAction = 'publish' | 'rollback'

export interface ReleaseRecord {
  revision: number
  action?: ReleaseAction | null
  actor?: string | null
  createdAt?: string | null
  sourceRevision?: number | null
}

export interface ReleaseIssue {
  message: string
  href?: string
  linkLabel?: string
}

interface ReleaseChange {
  title: string
  status: 'Added' | 'Updated' | 'Removed' | 'Hidden' | 'Shown'
  details?: string[]
  publicPath?: string
  live?: boolean
}

export interface ReleaseReview {
  revision: number
  checksum: string
  matchesLive: boolean
  pageCount: number
  mediaCount: number
  changes: ReleaseChange[]
  warnings: ReleaseIssue[]
}

const settingsLabels: Record<string, string> = {
  theme: 'Theme and motion', navigation: 'Navigation', headerAction:'Header button', footer: 'Footer introduction',
  footerGroups: 'Footer links', logo: 'Logo', cinematicGallery: 'Homepage photo cards',
  cinematicStudio: 'Homepage chapters and transitions',
}

const pageLabels: Record<string, string> = {
  title: 'Heading', intro: 'Introduction', eyebrow: 'Heading caption', description: 'Search description',
  image: 'Header image', imageAlt: 'Image description', imageCaption: 'Image caption',
  imageCrop: 'Image crop', focalX: 'Horizontal focal point', focalY: 'Vertical focal point',
  heroVariant: 'Header layout', heroPrimary: 'Main header button', heroSecondary: 'Secondary header button',
  interiorLayout:'Page layout',contentsNavigation:'On-this-page links',breadcrumbLabel:'Short navigation label',
}

function equal(left: unknown, right: unknown): boolean {
  if (left === right) return true
  if (left == null || right == null || typeof left !== 'object' || typeof right !== 'object') return false
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((item, i) => equal(item, right[i]))
  }
  const previous = left as Record<string, unknown>
  const next = right as Record<string, unknown>
  return [...new Set([...Object.keys(previous), ...Object.keys(next)])].every(key => equal(previous[key], next[key]))
}

function changedFields(previous: object | undefined, next: object): string[] {
  const oldValues = (previous ?? {}) as Record<string, unknown>
  const newValues = next as Record<string, unknown>
  return [...new Set([...Object.keys(oldValues), ...Object.keys(newValues)])].filter(key => !equal(oldValues[key], newValues[key]))
}

const fieldLabel = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase())

export function releaseChanges(current: SiteData | undefined, next: SiteData): ReleaseChange[] {
  const changes: ReleaseChange[] = []
  const currentPages = new Map(current?.pages.map(page => [page.path, page]))
  for (const page of next.pages) {
    const previous = currentPages.get(page.path)
    currentPages.delete(page.path)
    const publicPath = page.path
    if (!previous) {
      changes.push({ title: page.title, publicPath, status: page.hidden ? 'Hidden' : 'Added' })
      continue
    }
    const visibilityChanged = !!previous.hidden !== !!page.hidden
    const details = changedFields(previous, page).filter(key => key !== 'hidden').map(key => {
      if (key === 'sections') return previous.sections.length === page.sections.length ? 'Section content or order'
        : `Sections (${previous.sections.length} → ${page.sections.length})`
      return pageLabels[key] ?? fieldLabel(key)
    })
    if (visibilityChanged || details.length) changes.push({ title: page.title, publicPath, live: !previous.hidden,
      status: visibilityChanged ? (page.hidden ? 'Hidden' : 'Shown') : 'Updated', details })
  }
  for (const page of currentPages.values()) changes.push({ title: page.title, publicPath: page.path, live: !page.hidden, status: 'Removed' })

  const currentSettings = current ? { ...current, pages: undefined } : undefined
  const nextSettings = { ...next, pages: undefined }
  for (const key of changedFields(currentSettings, nextSettings)) {
    const previous = currentSettings?.[key as keyof typeof currentSettings]
    const value = nextSettings[key as keyof typeof nextSettings]
    changes.push({
      title: settingsLabels[key] ?? fieldLabel(key),
      status: previous === undefined ? 'Added' : value === undefined ? 'Removed' : 'Updated',
      details: previous && value && key === 'theme' ? changedFields(current?.theme, next.theme).map(fieldLabel) : undefined,
    })
  }
  return changes
}
