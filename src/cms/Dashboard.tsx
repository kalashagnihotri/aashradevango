import { Link } from '@payloadcms/ui'
import type { NavGroupType } from '@payloadcms/ui/shared'
import { ArrowRight, ArrowUpRight, ChevronDown, Clapperboard, Files, Images, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Payload, SanitizedPermissions, TypedUser, Where } from 'payload'
import { dayInIndia, queues } from '@/operations/model'
import { canRelease, hasRole } from './access'
import { isHostedTestEditor } from './hosted-test-studio'
import HomepagePreview from './HomepagePreview'
import ReleaseControls from './ReleaseControls'
import { intakeDestination, staffEntityLabel, staffGroupLabel, studioDestinations } from './StudioCommand'
import { StaffDisclosure } from './StaffDisclosure'
import { latestRelease } from './store'

type DashboardProps = {
  payload: Payload
  user: TypedUser
  permissions: SanitizedPermissions
  navGroups?: NavGroupType[]
}

const reviewQueues = [
  { slug: queues.admission, label: 'New admissions', description: 'Admission requests with New status.' },
  { slug: queues.visit, label: 'Upcoming visits', description: 'Confirmed visits from today, India time.' },
  { slug: queues.enquiry, label: 'New enquiries', description: 'General enquiries with New status.' },
  { slug: queues.volunteer, label: 'New volunteer applications', description: 'Volunteer applications with New status.' },
]

const releaseDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })

type WorkspaceTask = {
  href: string
  label: string
  description: string
  icon?: LucideIcon
  detail?: number | string
}

function WorkspaceTasks({ tasks, className }: { tasks: WorkspaceTask[]; className: string }) {
  return <ul className={className}>{tasks.map(({ href, label, description, icon: Icon, detail }) =>
    <li key={href}>
      <Link href={href} prefetch={false}>
        {Icon && <Icon aria-hidden="true" size={19}/>}
        <span><strong>{label}</strong><small>{description}</small></span>
        {detail !== undefined && <span className="staff-queue-count">{detail}</span>}
        <ArrowRight aria-hidden="true" size={16}/>
      </Link>
    </li>,
  )}</ul>
}

function WorkspaceDisclosure({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  const label = <><span>{title}</span><ChevronDown aria-hidden="true" size={18}/></>
  return <StaffDisclosure className="staff-disclosure" open={open} label={label}>
    <div className="staff-disclosure-content">{children}</div>
  </StaffDisclosure>
}

export default async function Dashboard({ payload, user, permissions, navGroups = [] }: DashboardProps) {
  if (!user || !payload || !permissions) return null
  const admin = payload.config.routes.admin
  const allowed = new Set(navGroups.flatMap(group => group.entities.map(entity => entity.slug)))
  const studio = studioDestinations(permissions, admin)
  const inbox = intakeDestination(user,permissions,admin)
  const canEditWebsite = !!permissions.globals?.website?.update
  const publisher = canRelease(user)
  const finance = hasRole(user, 'admin', 'finance')
  const canSeeWebsite = canEditWebsite || allowed.has('site-releases')
  const [head, counts] = await Promise.all([
    canSeeWebsite ? latestRelease(payload) : undefined,
    Promise.all(reviewQueues.filter(queue => allowed.has(queue.slug)).map(async queue => {
      const visit = queue.slug === queues.visit
      const params = new URLSearchParams({ 'where[status][equals]': visit ? 'confirmed' : 'new' })
      const where: Where = { status: { equals: visit ? 'confirmed' : 'new' } }
      if (visit) {
        const today = dayInIndia()
        where.confirmedDate = { greater_than_equal: today }
        params.set('where[confirmedDate][greater_than_equal]', today)
      }
      const result = await payload.count({ collection: queue.slug, where, user, overrideAccess: false }).catch(() => null)
      return { ...queue, count: result?.totalDocs, url: `${admin}/collections/${queue.slug}?${params}` }
    })),
  ])
  const history = publisher && head ? (await payload.find({
    collection: 'site-releases', sort: '-revision', limit: 100, depth: 0, overrideAccess: false, user,
    where: { revision: { less_than_equal: head.revision } },
    select: { revision: true, action: true, actor: true, createdAt: true, sourceRevision: true },
  })).docs : []
  const shortcuts = [
    ...studio.map(destination => destination.href.endsWith('/cinematic') ?
      { ...destination, description: 'Edit homepage chapters and gallery cards.', icon: Clapperboard } :
      { ...destination, description: 'Edit page content and sections.', icon: Files }),
    ...(allowed.has('media') ? [{
      href: admin + '/collections/media', label: 'Media Library',
      description: 'Browse, upload and crop images.', icon: Images,
    }] : []),
    ...(allowed.has('website') ? [{
      href: admin + '/globals/website', label: 'Website settings',
      description: 'Edit appearance, navigation and footer.', icon: SlidersHorizontal,
    }] : []),
  ]
  const featured = new Set(shortcuts.map(shortcut => shortcut.href))
  const directory = navGroups.map(group => ({
    ...group, entities: group.entities.filter(entity => !featured.has(`${admin}/${entity.type}/${entity.slug}`)),
  })).filter(group => group.entities.length)

  return <main className="staff-main" id="staff-workspace">
    <header className="staff-heading">
      <h1>Staff workspace</h1>
      <Link className="staff-secondary" href="/" prefetch={false}>View live website <ArrowUpRight aria-hidden="true" size={16}/></Link>
    </header>
    {isHostedTestEditor(user) && <p>You’re editing shared test drafts. Anyone with access to this test site can see those changes.</p>}

    {canSeeWebsite && <section className="staff-workspace" aria-labelledby="website-workspace-title">
      <header className="staff-website-header">
        <div>
          <h2 id="website-workspace-title">Website Studio</h2>
          <p className="staff-release-label" data-live={!!head}>
            {head ? 'Live release ' + head.revision : 'Awaiting the first publication'}
          </p>
          {head?.createdAt && <p className="staff-release-date">Published <time dateTime={head.createdAt}>
            {releaseDate.format(new Date(head.createdAt))}
          </time></p>}
        </div>
        {canEditWebsite && <HomepagePreview />}
      </header>
      {shortcuts.length > 0 && <WorkspaceTasks tasks={shortcuts} className="staff-editor-links"/>}
      {publisher && <div id="staff-publication" className="staff-publish-section">
        <h3>Publication</h3>
        <ReleaseControls revision={Number(head?.revision ?? 0)} history={history.map(row => ({
          revision: Number(row.revision),
          action: row.action === 'publish' || row.action === 'rollback' ? row.action : undefined,
          actor: typeof row.actor === 'string' ? row.actor : undefined,
          createdAt: typeof row.createdAt === 'string' ? row.createdAt : undefined,
          sourceRevision: typeof row.sourceRevision === 'number' ? row.sourceRevision : undefined,
        }))}/>
      </div>}
    </section>}

    {(counts.length > 0 || inbox || finance) && <WorkspaceDisclosure title="Foundation management" open={!canSeeWebsite}>
      <div className="staff-disclosure-actions">
        {inbox && <Link className="staff-secondary" href={inbox.href} prefetch={false}>Open intake inbox <ArrowRight aria-hidden="true" size={16}/></Link>}
        {finance && <Link className="staff-secondary" href="/finance-office" prefetch={false}>Open finance desk <ArrowRight aria-hidden="true" size={16}/></Link>}
      </div>
      {counts.length > 0 && <WorkspaceTasks className="staff-queue-list" tasks={counts.map(({ label, description, count, url }) => ({
        href: url, label, description, detail: count ?? 'Unavailable',
      }))}/>}
    </WorkspaceDisclosure>}
    {directory.length > 0 && <WorkspaceDisclosure title="All admin tools" open={!canSeeWebsite && !inbox && !finance}>
      <div className="staff-directory">{directory.map(group =>
        <section key={group.label}>
          <h2>{group.label === 'Website' ? 'Website records' : staffGroupLabel(group.label)}</h2>
          <ul>{group.entities.map(entity => <li key={entity.slug}>
            <Link href={`${admin}/${entity.type}/${entity.slug}`} prefetch={false}>
              {staffEntityLabel(entity)} <ArrowRight aria-hidden="true" size={14}/>
            </Link>
          </li>)}</ul>
        </section>,
      )}</div>
    </WorkspaceDisclosure>}
  </main>
}
