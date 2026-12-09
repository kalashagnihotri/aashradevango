import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { hasRole } from './access'
import { publicSite } from './page-visibility'
import { draftSite, latestRelease } from './store'
import type { SiteData } from './types'
import { isVisualPreview, visualPreviewSite } from './visual-preview'

export async function readSite(preview = false): Promise<SiteData> {
  if (preview) {
    if (isVisualPreview()) notFound()
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    if (!user || !hasRole(user, 'admin','publisher','editor')) notFound()
    return draftSite(payload, user)
  }
  const site = await readPublishedSite()
  if (!site) notFound()
  return site
}

export async function readPublishedSite(): Promise<SiteData | null> {
  if (isVisualPreview()) return visualPreviewSite
  const payload = await getPayload({ config })
  const release = await latestRelease(payload)
  return release?.schemaVersion === 1 ? publicSite(release.snapshot as unknown as SiteData) : null
}
