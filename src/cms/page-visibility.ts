import type { PageData, SiteData } from './types'

export const pageVisibilityLabel = 'Hide from website'
export const pageVisibilityHelp = 'When checked, the next publication hides the page and removes its public links. You can still edit and preview it here.'
export const homepageVisibilityError = 'The homepage must stay visible.'

export function isPublicPage(page: Pick<PageData, 'hidden'>) {
  return page.hidden !== true
}

export function sitePagePath(href?: string): string | undefined {
  if (!href) return
  if (href.startsWith('/')) return href
  const url = URL.parse(href)
  if (url && (url.origin === process.env.APP_ORIGIN || url.origin === process.env.AASHRAYALAYA_TEST_STUDIO_ORIGIN)) {
    return url.pathname.replace(/\/$/, '') || '/'
  }
}

export function publicSite(site: SiteData): SiteData {
  const hidden = new Set(site.pages.filter(page => !isPublicPage(page)).map(page => page.path))
  if (!hidden.size) return site

  const hidesLink = (href?: string) => hidden.has(sitePagePath(href) ?? '')

  const action = site.headerAction
  return {
    ...site,
    navigation: site.navigation.filter(link => !hidesLink(link.href)),
    footerGroups: site.footerGroups?.map(group => ({ ...group, links: group.links.filter(link => !hidesLink(link.href)) }))
      .filter(group => group.links.length > 0),
    headerAction: action && 'href' in action && hidesLink(action.href) ? { enabled: false } : action,
    pages: site.pages.filter(isPublicPage).map(page => ({
      ...page,
      heroPrimary: hidesLink(page.heroPrimary?.href) ? undefined : page.heroPrimary,
      heroSecondary: hidesLink(page.heroSecondary?.href) ? undefined : page.heroSecondary,
      sections: page.sections.map(section => ({
        ...section,
        href: hidesLink(section.href) ? undefined : section.href,
        items: section.items?.map(item => hidesLink(item.href) ? { ...item, href: undefined } : item),
      })),
    })),
  }
}
