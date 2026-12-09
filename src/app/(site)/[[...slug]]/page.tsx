import {admissionAction} from '@/operations/public-actions'
import LiveContent from '@/ui/LiveContent'
import { brandAssets } from '@/content/assets'
import { siteMapSections } from '@/content/site-map'
import {cache} from 'react'
import {notFound} from 'next/navigation'
import {headers} from 'next/headers'
import {readSite} from '@/cms/read'
import {isVisualPreview} from '@/cms/visual-preview'
import {Header,Footer} from '@/ui/Chrome'
import {Hero,Section} from '@/ui/Content'
import {InteriorContent} from '@/ui/InteriorContent'
import {Preview} from '@/ui/Interactive'
import IntakeForm from '@/operations/IntakeForm'
import {Giving,Result} from '@/finance/Giving'
import FoundationAppearance from '@/ui/FoundationAppearance'
import {foundationTheme} from '@/ui/foundation-theme'
import {trafficProof} from '@/traffic/server'
export const dynamic='force-dynamic'
const siteFor=cache(readSite)
type Props={params:Promise<{slug?:string[]}>,searchParams:Promise<{preview?:string;appearance?:string}>}
const kindByPath={'/admissions/apply':'admission','/visit/request':'visit','/get-involved/volunteer':'volunteer','/get-involved/partnership':'partnership','/contact':'enquiry'} as const
async function load(props:Props){const path='/'+((await props.params).slug||[]).join('/');const preview=(await props.searchParams).preview==='1';const site=await siteFor(preview);const page=site.pages.find(p=>p.path===path);if(!page)notFound();return {site,path,page,preview}}
export async function generateMetadata(props:Props){
 const {page,path,preview}=await load(props)
 const description = page.description || page.intro
 return {title:page.title,description,alternates:preview?undefined:{canonical:path},
   openGraph:preview ? undefined : {title:page.title,description,images:[(path !== '/' && page.image) || brandAssets.social]}}
}
export default async function Page(props:Props){
 const {site,path,page,preview}=await load(props),t=site.theme
 const proof = !preview && !isVisualPreview() ? trafficProof(path, await headers()) : undefined
 const ancestors = site.pages.filter(parent => parent.path !== '/' && path.startsWith(parent.path + '/'))
   .map(({path,title,eyebrow,breadcrumbLabel})=>({path,title,eyebrow,breadcrumbLabel}))
 const kind=kindByPath[path as keyof typeof kindByPath]
 const admission = path==='/' && !preview ? await admissionAction() : undefined
 const controlled = kind || path==='/donate' || path==='/donate/result'
 const publishedPage = path === '/sitemap' && !preview ? {...page, sections:siteMapSections(site.pages)} : page
 const workflow = preview ? controlled && <p className="wrap draft-form">Forms and checkout are paused in this private preview.</p> : <>{kind&&<div className="wrap workflow"><IntakeForm kind={kind}/></div>}{path==='/donate'&&<div className="wrap workflow"><Giving/></div>}{path==='/donate/result'&&<div className="wrap workflow"><Result/></div>}</>
 const content = <>
   <a className="skip" href="#content">Skip to content</a>{preview&&<Preview/>}<Header site={site} path={path}/>
   <main id="content" tabIndex={-1}>{preview
     ? <LiveContent page={page} pages={ancestors} theme={t}>{workflow}</LiveContent>
     : path === '/' ? <>
       <Hero page={page} home admission={admission}/>{workflow}{page.sections.map((s,i)=><Section s={s} theme={t} admission={admission} key={s.id||i}/>)}
     </> : <InteriorContent page={publishedPage} pages={ancestors} theme={t}>{workflow}</InteriorContent>}
   </main><Footer site={site}/>
   {proof && <script src="/site-traffic.js" data-page={path} data-proof={proof} referrerPolicy="no-referrer" async/>}
 </>
 if (preview && (await props.searchParams).appearance === '1') return <FoundationAppearance theme={t}>{content}</FoundationAppearance>
 return <div className="foundation" {...foundationTheme(t)}>{content}</div>
}
