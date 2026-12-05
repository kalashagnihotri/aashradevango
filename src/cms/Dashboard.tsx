import type {NavGroupType} from '@payloadcms/ui/shared'
import { ArrowRight, ArrowUpRight, Files, Images, SlidersHorizontal } from 'lucide-react'
import type { ServerComponentProps } from 'payload'
import { canRelease, hasRole } from './access'
import { checksum, draftSite, latestRelease } from './store'
import { ContentError } from './validate'
import ReleaseControls from './ReleaseControls'
import HomepagePreview from './HomepagePreview'

const websiteLinks = [
  { slug:'website', href:'/admin/globals/website', label:'Website settings', description:'Homepage photo cards, navigation, footer and appearance.', icon:SlidersHorizontal },
  { slug:'pages', href:'/admin/collections/pages', label:'Pages', description:'Headings, content, images and page layout.', icon:Files },
  { slug:'media', href:'/admin/collections/media', label:'Media Library', description:'Upload, crop and review images before publishing.', icon:Images },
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
  const matchesLive = !!head && hash === head.checksum
  const history = publisher && head ? (await payload.find({collection:'site-releases',sort:'-revision',limit:100,depth:0,
    overrideAccess:false,user,where:{revision:{less_than:head.revision}}, select:{revision:true,checksum:true}})).docs : []
  const directory = navGroups.map(group => ({
    ...group, entities:group.entities.filter(entity => !editor || !websiteLinks.some(link => link.slug === entity.slug)),
  })).filter(group => group.entities.length)
  return <main className="staff-main" id="staff-workspace">
    <header className="staff-heading">
      <div><p>Aashrayalaya Seva Foundation</p><h1>Staff workspace</h1></div>
      <a className="staff-secondary" href="/">View live website <ArrowUpRight aria-hidden="true" size={16}/></a>
    </header>
    {content && <section className="staff-workspace" aria-labelledby="website-workspace-title">
      <header className="staff-website-header">
        <div>
          <h2 id="website-workspace-title">Website editor</h2>
          <p className="staff-release-label" data-live={!!head}>{head ? 'Live release ' + head.revision : 'Awaiting the first publication'}</p>
        </div>
        {editor && <HomepagePreview />}
      </header>
      {editor && <>
        <ol className="staff-website-steps">
          <li><strong>Edit and save</strong><span>Save changes as a private draft.</span></li>
          <li><strong>Review the draft</strong><span>Check different screen sizes.</span></li>
          <li><strong>Publish</strong><span>A publisher releases the reviewed website.</span></li>
        </ol>
        <ul className="staff-editor-links">{websiteLinks.map(({href,label,description,icon:Icon}) => <li key={href}>
          <a href={href}>
            <span className="staff-shortcut-icon"><Icon aria-hidden="true" size={20}/></span>
            <strong>{label} <ArrowRight aria-hidden="true" size={16}/></strong>
            <span>{description}</span>
          </a>
        </li>)}</ul>
      </>}
      {publisher && <div className="staff-publish-section">
        <h3>Publication</h3>
        <p role="status" className="staff-publish-status" data-state={issue ? 'error' : matchesLive ? 'current' : 'review'}>
          {issue || (matchesLive ? 'The saved draft matches the live release.' : 'Review the saved draft before publishing all website changes.')}
        </p>
        <ReleaseControls revision={Number(head?.revision ?? 0)} draftChecksum={hash}
          history={history.map(row => ({revision:Number(row.revision),checksum:String(row.checksum)}))}/>
      </div>}
    </section>}
    {finance && <p><a className="staff-secondary" href="/finance-office">Open finance desk <ArrowRight aria-hidden="true" size={16}/></a></p>}
    <div className="staff-directory">{directory.map(group => <section key={group.label}>
      <h2>{group.label}</h2>
      <ul>{group.entities.map(entity => <li key={entity.slug}>
        <a href={'/admin/'+entity.type+'/'+entity.slug}>{typeof entity.label === 'string' ? entity.label : entity.slug.replaceAll('-', ' ')} <ArrowRight aria-hidden="true" size={14}/></a>
      </li>)}</ul>
    </section>)}</div>
  </main>
}
