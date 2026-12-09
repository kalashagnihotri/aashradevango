import type { EntryData, PageData, SectionData } from '@/cms/types'
import { isPublicPage } from '@/cms/page-visibility'
import { safePath } from '@/cms/validate'

export type SiteMapPage = Pick<PageData,'path'|'title'|'intro'|'breadcrumbLabel'|'hidden'> & Partial<Pick<PageData,'sections'>>

export function siteMapSections(pages: readonly SiteMapPage[]): SectionData[] {
  const available = new Set(pages.filter(isPublicPage).map(page => page.path).filter(safePath))
  const siteMap = pages.find(page => page.path === '/sitemap' && isPublicPage(page))
  const listed = new Map<string, EntryData[]>()
  const sections = (siteMap?.sections ?? []).flatMap(section => {
    if (section.kind !== 'links') return [section]
    const items: EntryData[] = []
    for (const item of section.items ?? []) {
      if (!item.href || !available.has(item.href) || item.href === '/sitemap' || listed.has(item.href)) continue
      items.push(item)
      listed.set(item.href, items)
    }
    return items.length ? [{...section, items}] : []
  })

  const more: EntryData[] = []
  for (const page of pages) {
    if (!available.has(page.path) || page.path === '/sitemap' || listed.has(page.path)) continue
    const parent = page.path.slice(0, page.path.lastIndexOf('/'))
    const group = listed.get(parent) ?? more
    group.push({
      title: page.breadcrumbLabel || page.title.replace(/\.$/, ''),
      body: page.intro,
      href: page.path,
    })
    listed.set(page.path, group)
  }
  if (more.length) sections.push({kind:'links', title:'More pages', items:more})
  return sections
}
