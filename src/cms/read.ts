import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { hasRole } from './access'
import { draftSite, latestRelease } from './store'
import type { SiteData } from './types'

export async function readSite(preview = false): Promise<SiteData> {
  if (preview) {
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
  const payload = await getPayload({ config })
  const release = await latestRelease(payload)
  return release?.schemaVersion === 1 ? release.snapshot as unknown as SiteData : null
}
