import type {NavGroupType} from '@payloadcms/ui/shared'
import type { ServerComponentProps } from 'payload'
import { canRelease, hasRole } from './access'
import { checksum, draftSite, latestRelease } from './store'
import { ContentError } from './validate'
import ReleaseControls from './ReleaseControls'

export default async function Dashboard({payload,user,navGroups=[]}: ServerComponentProps & {navGroups?:NavGroupType[]}) {
  if (!user || !payload) return null
  const finance = hasRole(user,'admin','finance')
  const content = hasRole(user,'admin','publisher','editor','observer')
  const head = content ? await latestRelease(payload) : undefined
  let hash: string | undefined
  let issue = ''
  const publisher = canRelease(user)
  if (publisher) {
    try { hash = checksum(await draftSite(payload,user,undefined,false)) }
    catch (e) { issue = e instanceof ContentError ? e.message : 'The working copy could not be validated.' }
  }
  const history = publisher && head ? (await payload.find({collection:'site-releases',sort:'-revision',limit:100,depth:0,
    overrideAccess:false,user,where:{revision:{less_than:head.revision}}, select:{revision:true,checksum:true}})).docs : []
  return <main className="staff-main" id="staff-workspace">
    <header className="staff-heading"><div><p>Aashrayalaya Seva Foundation</p><h1>Staff workspace</h1></div><a href="/">View website</a></header>
    {(content || finance) && <section aria-label="Site and finance shortcuts" className="staff-workspace">
    {content && <><h2>Website publication</h2><p>{head ? 'Active release ' + head.revision + '.' : 'The website has no active release.'}
      {hasRole(user,'admin','publisher','editor') && <> <a href="/?preview=1">Preview saved changes</a> · <a href="/cinematic/homepage?preview=1">Preview homepage photo cards</a></>}</p></>}
    {issue && <p role="status">{issue}</p>}
    {publisher && <ReleaseControls revision={Number(head?.revision ?? 0)} draftChecksum={hash}
      history={history.map(row => ({revision:Number(row.revision),checksum:String(row.checksum)}))}/>}
    {finance && <p><a href="/finance-office">Open finance desk</a></p>}
  </section>}
  <div className="staff-directory">{navGroups.map(group => <section key={group.label}><h2>{group.label}</h2>
    <ul>{group.entities.map(entity => <li key={entity.slug}><a href={'/admin/'+entity.type+'/'+entity.slug}>{typeof entity.label === 'string' ? entity.label : entity.slug.replaceAll('-', ' ')}</a></li>)}</ul>
  </section>)}</div>
  </main>
}
