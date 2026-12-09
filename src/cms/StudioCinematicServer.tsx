import { notFound } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { canPublishWebsite,hasRole } from './access'
import { getStudioState } from './studio-cinematic-req'
import { StudioCinematic } from './StudioCinematic'
import { StudioAdminShell } from './StudioAdminShell'

export default async function StudioCinematicServer(view:AdminViewServerProps) {
  const {req} = view.initPageResult
  if (!req.user || !hasRole(req.user,'admin','publisher','editor')) notFound()
  return <StudioAdminShell view={view}><StudioCinematic initial={await getStudioState(req)} allowPublish={canPublishWebsite(req.user)}/></StudioAdminShell>
}
