import type {NavGroupType} from '@payloadcms/ui/shared'
import type { ServerComponentProps } from 'payload'
import { canRelease, hasRole } from './access'
import { checksum, draftSite, latestRelease } from './store'
import { ContentError } from './validate'
import ReleaseControls from './ReleaseControls'
import HomepagePreview from './HomepagePreview'

const websiteLinks = [
  { href:'/admin/globals/website', label:'Website settings', description:'Homepage photo cards, navigation, footer and appearance.' },
  { href:'/admin/collections/pages', label:'Pages', description:'Headings, content, images and page layout.' },
  { href:'/admin/collections/media', label:'Media Library', description:'Upload, crop and review images before publishing.' },
]

export default async function Dashboard({payload,user,navGroups=[]}: ServerComponentProps & {navGroups?:NavGroupType[]}) {
  if (!user || !payload) return null
  const finance = hasRole(user,'admin','finance')
  const editor = hasRole(user,'admin','publisher','editor')
  const content = editor || hasRole(user,'observer')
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
    <header className="staff-heading"><div><p>Aashrayalaya Seva Foundation</p><h1>Staff workspace</h1></div><a href="/">View live website</a></header>
    {content && <section className="staff-workspace" aria-labelledby="website-workspace-title">
      <header className="staff-website-header">
        <div>
          <h2 id="website-workspace-title">Website editor</h2>
          <p>{head ? 'Live release ' + head.revision : 'Awaiting the first publication'}</p>
        </div>
        {editor && <HomepagePreview />}
      </header>
      {editor && <>
        <ol className="staff-website-steps">
          <li><strong>Edit and save</strong><span>Save changes as a private draft.</span></li>
          <li><strong>Review the draft</strong><span>Check the homepage at different screen sizes.</span></li>
          <li><strong>Publish</strong><span>A publisher releases the reviewed website.</span></li>
        </ol>
        <ul className="staff-editor-links">{websiteLinks.map(link => <li key={link.href}>
          <a href={link.href}><strong>{link.label}</strong><span>{link.description}</span></a>
        </li>)}</ul>
      </>}
      {publisher && <div className="staff-publish-section">
        <h3>Publication</h3>
        <p role="status">{issue || (head && hash === head.checksum ? 'The saved draft matches the live release.' : 'Review the saved draft before publishing all website changes.')}</p>
        <ReleaseControls revision={Number(head?.revision ?? 0)} draftChecksum={hash}
          history={history.map(row => ({revision:Number(row.revision),checksum:String(row.checksum)}))}/>
      </div>}
    </section>}
    {finance && <p><a href="/finance-office">Open finance desk</a></p>}
  <div className="staff-directory">{navGroups.map(group => <section key={group.label}><h2>{group.label}</h2>
    <ul>{group.entities.map(entity => <li key={entity.slug}><a href={'/admin/'+entity.type+'/'+entity.slug}>{typeof entity.label === 'string' ? entity.label : entity.slug.replaceAll('-', ' ')}</a></li>)}</ul>
  </section>)}</div>
  </main>
}
