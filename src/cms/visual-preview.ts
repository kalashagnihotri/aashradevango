import { pages } from '@/content/pages'
import { defaultFooter, defaultNavigation, defaultTheme, type SiteData } from './types'

export function isVisualPreview() {
  return process.env.VERCEL_ENV === 'preview' && process.env.AASHRAYALAYA_VISUAL_PREVIEW === '1'
}

export const visualPreviewSite: SiteData = {
  pages,
  theme: { ...defaultTheme, motion: 'standard' },
  navigation: defaultNavigation,
  footer: defaultFooter,
  cinematicStudio: {
    version: 1,
    chapters: { participate: { scrollScreens: 1.65 } },
    photos: { village: { caption: 'A hillside village in the Himalayan foothills.' } },
  },
}
