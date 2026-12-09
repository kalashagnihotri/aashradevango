import { getNavGroups, type NavGroupType } from '@payloadcms/ui/shared'
import type { Payload, PayloadRequest, SanitizedPermissions, TypedUser, VisibleEntities } from 'payload'
import { kinds, queues } from '@/operations/model'
import { mayOperate } from '@/operations/storage'
import { studioInboxPath } from '@/operations/studio-inbox-data'
import { canPublishWebsite, hasRole } from './access'
import { hostedTestStudioRequest, isHostedTestEditor } from './hosted-test-studio'
import { StudioCommandPalette, StudioSidebar, type StudioDestination } from './StudioCommandPalette'

type StudioAdminProps = {
  payload: Payload
  permissions: SanitizedPermissions
  i18n: PayloadRequest['i18n']
  visibleEntities?: VisibleEntities
  req?: PayloadRequest
  user?: TypedUser
}

const studioGroup = 'Website Studio'

export function studioDestinations(permissions: SanitizedPermissions, adminRoute = '/admin'): StudioDestination[] {
  return [
    ...(permissions.globals?.website?.update ? [{
      label: 'Cinematic homepage',
      href: adminRoute + '/studio/cinematic',
      group: studioGroup,
      keywords: 'edit home gallery photos motion chapters',
    }] : []),
    ...(permissions.collections?.pages?.update ? [{
      label: 'Pages editor',
      href: adminRoute + '/studio/pages',
      group: studioGroup,
      keywords: 'visual editor page builder text layout sections',
    }] : []),
  ]
}

export function intakeDestination(user: TypedUser, permissions: SanitizedPermissions, adminRoute: string): StudioDestination | undefined {
  if (!mayOperate(user) || !kinds.some(kind => permissions.collections?.[queues[kind]]?.read)) return
  return { label:'Intake inbox',href:adminRoute + studioInboxPath,group:'Foundation Management',keywords:'requests cases follow up admission enquiries visits volunteers' }
}

export function staffGroupLabel(label: string) {
  if (label === 'Website') return studioGroup
  if (label === 'Intake and operations') return 'Foundation Management'
  if (label === 'Settings') return 'Administration'
  return label
}

export function staffEntityLabel(entity: NavGroupType['entities'][number]) {
  return typeof entity.label === 'string' ? entity.label : entity.label.en ?? entity.slug.replaceAll('-', ' ')
}

export function StudioCommand({ payload, permissions, i18n, visibleEntities, req, user }: StudioAdminProps) {
  const staff = req?.user ?? user
  if (!staff || !permissions || !visibleEntities) return null

  const admin = payload.config.routes.admin
  const testWorkspace = isHostedTestEditor(staff) || !!(req && hostedTestStudioRequest(req.headers))
  const groups = getNavGroups(permissions, visibleEntities, payload.config, i18n)
  const inbox = intakeDestination(staff,permissions,admin)
  const destinations: StudioDestination[] = [
    { label: 'Dashboard', href: admin, group: 'Overview', keywords: 'staff workspace' },
    ...studioDestinations(permissions, admin),
    ...(inbox ? [inbox] : []),
    { label: 'View live website', href: '/', group: 'Overview', keywords: 'public homepage' },
    ...groups.flatMap(group => group.entities.map(entity => ({
      label: staffEntityLabel(entity),
      href: `${admin}/${entity.type}/${entity.slug}`,
      group: staffGroupLabel(group.label),
      keywords: entity.slug.replaceAll('-', ' '),
    }))),
    ...(!testWorkspace ? [{ label: 'My account', href: admin + payload.config.admin.routes.account, group: 'Preferences', keywords: 'profile settings password admin theme' }] : []),
  ]
  if (permissions.collections?.media?.create && visibleEntities.collections.includes('media')) {
    destinations.push({ label: 'Upload media', href: admin + '/collections/media/create', group: studioGroup, keywords: 'new image photo' })
  }
  if (canPublishWebsite(staff)) {
    destinations.push({ label: 'Review publication', href: admin + '#staff-publication', group: studioGroup, keywords: 'saved draft publish release rollback' })
  }
  if (hasRole(staff, 'admin', 'finance')) {
    destinations.push({ label: 'Finance desk', href: '/finance-office', group: 'Finance', keywords: 'giving donation sandbox' })
  }
  return <>
    {testWorkspace && <span data-hosted-test-studio hidden />}
    <StudioCommandPalette destinations={destinations} staffID={String(staff.id)} />
  </>
}

export function StudioNavigation({ payload, permissions, user }: StudioAdminProps) {
  if (!user || !permissions) return null
  const destinations = studioDestinations(permissions, payload.config.routes.admin)
  const inbox = intakeDestination(user,permissions,payload.config.routes.admin)
  if (inbox) destinations.push(inbox)
  return destinations.length > 0 ? <StudioSidebar destinations={destinations} /> : null
}
