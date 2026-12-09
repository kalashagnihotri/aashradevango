import { Link } from '@payloadcms/ui'
import type { NavGroupType } from '@payloadcms/ui/shared'
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ClipboardList, Files, ImagePlus, Images, Mail, SlidersHorizontal, Users, type LucideIcon } from 'lucide-react'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import type { Payload, SanitizedPermissions, TypedUser, Where } from 'payload'
import { dayInIndia, queues } from '@/operations/model'
import { mayReadHostedIntake } from '@/operations/storage'
import { readTraffic, trafficOrigin } from '@/traffic/server'
import { canPublishWebsite, hasRole } from './access'
import { isHostedTestEditor } from './hosted-test-studio'
import { isPublicPage } from './page-visibility'
import HomepagePreview from './HomepagePreview'
import ReleaseControls from './ReleaseControls'
import { intakeDestination, staffEntityLabel, staffGroupLabel, studioDestinations } from './StudioCommand'
import { StaffDisclosure } from './StaffDisclosure'
import { releaseChanges } from './release-review'
import { draftSite, latestRelease } from './store'
import { bundledStudioPhotos } from './studio-cinematic-model'
import type { SiteData } from './types'
import { ContentError } from './validate'
import { WebsiteTraffic } from './WebsiteTraffic'

type DashboardProps = {
  payload: Payload
  user: TypedUser
  permissions: SanitizedPermissions
  navGroups?: NavGroupType[]
  searchParams?: Record<string, string | string[]>
}

const reviewQueues = [
  { slug: queues.admission, label: 'New admissions', description: 'Requests marked New', icon: ClipboardList },
  { slug: queues.visit, label: 'Upcoming visits', description: 'Confirmed from today · India time', icon: CalendarDays },
  { slug: queues.enquiry, label: 'New enquiries', description: 'Enquiries marked New', icon: Mail },
  { slug: queues.volunteer, label: 'New volunteer applications', description: 'Applications marked New', icon: Users },
]

const releaseDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })
const activityDate = new Intl.DateTimeFormat('en-IN', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
})

type WorkspaceTask = {
  href: string
  label: string
  description: string
  icon?: LucideIcon
}

function WorkspaceTasks({ tasks, className }: { tasks: WorkspaceTask[]; className: string }) {
  return <ul className={className}>{tasks.map(({ href, label, description, icon: Icon }) =>
    <li key={href}>
      <Link href={href} prefetch={false}>
        {Icon && <Icon aria-hidden="true" size={19}/>}
        <span><strong>{label}</strong><small>{description}</small></span>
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

type DashboardMetric = WorkspaceTask & { count?: number; unavailable?: string }

function DashboardMetrics({ metrics }: { metrics: DashboardMetric[] }) {
  if (!metrics.length) return null
  return <section className="staff-dashboard-summary" aria-labelledby="staff-dashboard-summary-title">
    <h2 id="staff-dashboard-summary-title">At a glance</h2>
    <ul className="staff-dashboard-metrics">
      {metrics.map(({href,label,count,description,icon:Icon,unavailable}) => <li key={label}>
        <a href={href}>
          <span className="staff-metric-label">{Icon && <Icon size={17} aria-hidden="true"/>}{label}</span>
          <strong>{count ?? unavailable ?? 'Unavailable'}</strong>
          <span className="staff-metric-description">{description}</span>
          <ArrowRight className="staff-metric-arrow" size={15} aria-hidden="true"/>
        </a>
      </li>)}
    </ul>
  </section>
}

type DashboardActivity = { href: string; label: string; time: string }

function RecentActivity({ entries }: { entries: DashboardActivity[] }) {
  return <section className="staff-dashboard-card staff-activity" aria-labelledby="staff-activity-title">
    <h2 id="staff-activity-title">Recent activity</h2>
    {entries.length ? <ol>
      {entries.map(({href,label,time}) => <li key={href + label + time}>
        <Link href={href} prefetch={false}>{label}</Link>
        <time dateTime={time}>{activityDate.format(new Date(time))} IST</time>
      </li>)}
    </ol> : <p>No recent website activity is available.</p>}
  </section>
}

export default async function Dashboard({ payload, user, permissions, navGroups = [], searchParams }: DashboardProps) {
  if (!user || !payload || !permissions) return null
  const admin = payload.config.routes.admin
  const allowed = new Set(navGroups.flatMap(group => group.entities.map(entity => entity.slug)))
  const studio = studioDestinations(permissions, admin)
  const inbox = intakeDestination(permissions,admin)
  const canEditWebsite = !!permissions.globals?.website?.update
  const publisher = canPublishWebsite(user)
  const period = searchParams?.traffic === '30' ? 30 : 7
  const requestHeaders = await headers()
  const hostedIntake = mayReadHostedIntake(user, requestHeaders)
  const analyticsEnabled = publisher && trafficOrigin(requestHeaders)
  const finance = hasRole(user, 'admin', 'finance')
  const canSeeWebsite = canEditWebsite || allowed.has('site-releases')
  const pendingMediaURL = admin + '/collections/media?' + new URLSearchParams({'where[status][equals]':'pending'})
  const [head, queuesToReview, draft, pendingMedia, audit, traffic] = await Promise.all([
    canSeeWebsite ? latestRelease(payload) : undefined,
    Promise.all(reviewQueues.filter(queue => allowed.has(queue.slug)).map(async queue => {
      const visit = queue.slug === queues.visit && !hostedIntake
      const today = dayInIndia()
      const params = new URLSearchParams({ 'where[status][equals]': visit ? 'confirmed' : 'new' })
      if (visit) params.set('where[confirmedDate][greater_than_equal]', today)
      const where: Where = visit
        ? { status: { equals: 'confirmed' }, confirmedDate: { greater_than_equal: today } }
        : { status: { equals: 'new' } }
      const result = await payload.count({ collection: queue.slug, where, user, req: { headers: requestHeaders }, overrideAccess: false }).catch(() => null)
      if (hostedIntake && inbox) {
        const admission = queue.slug === queues.admission
        return { ...queue, label: admission ? 'New test admissions' : 'New test appointments', description: 'Test requests marked New',
          count: result?.totalDocs, href: `${inbox.href}?queue=${admission ? 'admission' : 'visit'}&status=new` }
      }
      return { ...queue, count: result?.totalDocs, href: `${admin}/collections/${queue.slug}?${params}` }
    })),
    canEditWebsite ? draftSite(payload,user).then(site=>({site})).catch((error: unknown)=>({
      issue: error instanceof ContentError ? error.message : 'The saved draft could not be checked.',
    })) : undefined,
    allowed.has('media') ? payload.count({
      collection:'media', user, overrideAccess:false, where:{status:{equals:'pending'}},
    }).catch(()=>null) : undefined,
    allowed.has('cms-audit') ? payload.find({
      collection:'cms-audit', user, overrideAccess:false, depth:0, sort:'-createdAt', limit:24,
      select:{action:true,resource:true,createdAt:true},
      where:{action:{in:['save-page','save-settings','media-approved','media-pending']}},
    }).catch(()=>null) : undefined,
    analyticsEnabled ? readTraffic(payload, period).catch(() => 'unavailable' as const) : 'disabled' as const,
  ])
  const published = head?.snapshot as SiteData | undefined
  const changes = draft && 'site' in draft ? releaseChanges(published,draft.site) : undefined
  const draftIssue = draft && 'issue' in draft ? draft.issue : undefined
  const history = publisher && head ? (await payload.find({
    collection: 'site-releases', sort: '-revision', limit: 100, depth: 0, overrideAccess: false, user,
    where: { revision: { less_than_equal: head.revision } },
    select: { revision: true, action: true, actor: true, createdAt: true, sourceRevision: true },
  })).docs : []
  const activity: DashboardActivity[] = [
    ...history.slice(0,6).flatMap<DashboardActivity>(row=>typeof row.createdAt === 'string' ? [{
      label: row.action === 'rollback' ? `Restored release ${row.sourceRevision ?? row.revision}` : `Published release ${row.revision}`,
      href: `${admin}/collections/site-releases/${encodeURIComponent(row.id)}`, time:row.createdAt,
    }] : []),
    ...(audit?.docs ?? []).flatMap<DashboardActivity>(row => {
      if (typeof row.resource !== 'string' || typeof row.createdAt !== 'string') return []
      const [scope, id] = row.resource.split('/')
      if (scope === 'website') return [{href:admin + '/globals/website',label:'Saved website settings',time:row.createdAt}]
      if (scope === 'pages' && id && canEditWebsite) return [{href:admin + '/studio/pages?page=' + encodeURIComponent(id),label:'Saved a page draft',time:row.createdAt}]
      if (scope === 'media' && id && allowed.has('media')) return [{
        href:admin + '/collections/media/' + encodeURIComponent(id),
        label:row.action === 'media-approved' ? 'Approved a media asset' : 'Saved a media asset',time:row.createdAt,
      }]
      return []
    }),
  ].sort((a,b)=>a.time.localeCompare(b.time))
  const recentActivity = [...new Map(activity.map(entry=>[entry.href,entry])).values()]
    .sort((a,b)=>b.time.localeCompare(a.time)).slice(0,6)
  const homepage = studio.find(destination=>destination.href.endsWith('/cinematic'))
  const photo = published?.cinematicStudio?.photos?.hills
  const landscape = photo?.image ?? bundledStudioPhotos.find(item=>item.key === (photo?.bundled ?? 'hills'))?.src
  const position = photo?.focus ? `${photo.focus.x * 100}% ${photo.focus.y * 100}%` : 'center'
  const shortcuts = [
    ...(hostedIntake && inbox ? [{ href: inbox.href, label: 'Test submissions', description: 'View sample admissions and appointments.', icon: ClipboardList }] : []),
    ...studio.filter(destination=>destination!==homepage).map(destination=>({
      ...destination, description: 'Edit page content and sections.', icon: Files,
    })),
    ...(allowed.has('media') ? [{
      href: admin + '/collections/media', label: 'Media Library',
      description: 'Browse photographs and videos.', icon: Images,
    }] : []),
    ...(permissions.collections?.media?.create && allowed.has('media') ? [{
      href: admin + '/collections/media/create', label: 'Upload media',
      description: 'Add a photograph or video.', icon: ImagePlus,
    }] : []),
    ...(allowed.has('website') ? [{
      href: admin + '/globals/website', label: 'Website settings',
      description: 'Edit appearance, navigation and footer.', icon: SlidersHorizontal,
    }] : []),
  ]
  const metrics: DashboardMetric[] = [
    ...(canEditWebsite ? [{
      href: publisher ? '#staff-publication' : admin + '/studio/pages',
      label:'Draft changes', count:changes?.length, description:'Changed pages and settings in the saved draft',
      unavailable:draftIssue ? 'Review needed' : undefined, icon:Files,
    }] : []),
    ...(allowed.has('media') ? [{
      href:pendingMediaURL, label:'Media awaiting review', count:pendingMedia?.totalDocs,
      description:'Uploads with Pending status', icon:Images,
    }] : []),
    ...queuesToReview,
  ]
  const featured = new Set([...shortcuts.map(shortcut => shortcut.href), homepage?.href])
  const directory = navGroups.map(group => ({
    ...group, entities: group.entities.filter(entity => !featured.has(`${admin}/${entity.type}/${entity.slug}`)),
  })).filter(group => group.entities.length)

  return <main className="staff-main" id="staff-workspace">
    <header className="staff-heading">
      <div>
        <h1>Dashboard</h1>
        {isHostedTestEditor(user) && <p>Preview drafts and publish edits to the test website.</p>}
      </div>
      <Link className="staff-secondary" href="/" prefetch={false}>View live website <ArrowUpRight aria-hidden="true" size={16}/></Link>
    </header>

    {publisher && <WebsiteTraffic admin={admin} period={period} report={traffic}
      titles={new Map(published?.pages.filter(isPublicPage).map(page => [page.path, page.path === '/' ? 'Home' : page.title]))} />}
    <DashboardMetrics metrics={metrics} />

    {canSeeWebsite && <div className="staff-dashboard-grid">
      <section className="staff-dashboard-card staff-website-card" aria-labelledby="website-workspace-title">
        {landscape && <img className="staff-homepage-thumbnail" src={landscape} alt="" width={600} height={240} style={{objectPosition:position}}/>}
        <div className="staff-website-card-copy">
          <h2 id="website-workspace-title">Website overview</h2>
          <p className="staff-release-label" data-live={!!head}>
            {head ? 'Live release ' + head.revision : 'Awaiting the first publication'}
          </p>
          {head?.createdAt && <p className="staff-release-date">Published <time dateTime={head.createdAt}>
            {releaseDate.format(new Date(head.createdAt))}
          </time></p>}
          <div className="staff-disclosure-actions">
            {homepage && <Link className="staff-secondary staff-edit-homepage" href={homepage.href} prefetch={false}>Edit homepage <ArrowRight aria-hidden="true" size={16}/></Link>}
            {canEditWebsite && <HomepagePreview />}
          </div>
        </div>
      </section>
      {shortcuts.length > 0 && <section className="staff-dashboard-card staff-quick-actions" aria-labelledby="staff-quick-actions-title">
        <h2 id="staff-quick-actions-title">Quick actions</h2>
        <WorkspaceTasks tasks={shortcuts} className="staff-editor-links"/>
      </section>}
      {(canEditWebsite || publisher) && <section id="staff-publication" className="staff-dashboard-card staff-publish-section" aria-labelledby="staff-publication-title">
        <h2 id="staff-publication-title">Publication</h2>
        {draftIssue && <p className="staff-dashboard-issue" role="status">{draftIssue}</p>}
        {canEditWebsite && !draftIssue && changes && <p>{changes.length ? 'Review the saved draft to check what will go live.' : 'The saved draft matches the live website.'}</p>}
        {publisher && <ReleaseControls revision={Number(head?.revision ?? 0)} history={history.map(row => ({
          revision: Number(row.revision),
          action: row.action === 'publish' || row.action === 'rollback' ? row.action : undefined,
          actor: typeof row.actor === 'string' ? row.actor : undefined,
          createdAt: typeof row.createdAt === 'string' ? row.createdAt : undefined,
          sourceRevision: typeof row.sourceRevision === 'number' ? row.sourceRevision : undefined,
        }))}/>}
      </section>}
      <RecentActivity entries={recentActivity}/>
    </div>}

    {(inbox || finance) && <WorkspaceDisclosure title="Foundation management" open={!canSeeWebsite}>
      <div className="staff-disclosure-actions">
        {inbox && <Link className="staff-secondary" href={inbox.href} prefetch={false}>Open intake inbox <ArrowRight aria-hidden="true" size={16}/></Link>}
        {finance && <Link className="staff-secondary" href="/finance-office" prefetch={false}>Open finance desk <ArrowRight aria-hidden="true" size={16}/></Link>}
      </div>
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
