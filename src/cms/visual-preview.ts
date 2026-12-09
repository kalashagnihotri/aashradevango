import { pages } from '@/content/pages'
import { landingActions, landingNavigation } from '@/content/landing-site'
import { publicSite } from './page-visibility'
import { defaultFooter, defaultTheme, type SiteData } from './types'

export function isVisualPreview() {
  return process.env.VERCEL_ENV === 'preview' && process.env.AASHRAYALAYA_VISUAL_PREVIEW === '1'
}

const landingPaths = new Set(landingNavigation.map(link => link.href))

export const visualPreviewSite = publicSite({
  pages:pages.map(page => landingPaths.has(page.path) ? page : {...page,hidden:true}),
  theme: { ...defaultTheme, motion: 'standard' },
  navigation: landingNavigation,
  headerAction:{enabled:false},
  footer: defaultFooter,
  cinematicStudio: {
    version: 1,
    actions:landingActions,
    chapters: { participate: { scrollScreens: 1.65 } },
    photos: { village: { caption: 'A hillside village in the Himalayan foothills.' } },
  },
} satisfies SiteData)
