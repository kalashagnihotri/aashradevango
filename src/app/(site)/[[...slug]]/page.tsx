import {Breadcrumbs} from '@/ui/Breadcrumbs'
import {admissionAction} from '@/operations/public-actions'
import LiveContent from '@/ui/LiveContent'
import { brandAssets } from '@/content/assets'
import type {CSSProperties} from 'react'
import {cache} from 'react'
import {notFound} from 'next/navigation'
import {readSite} from '@/cms/read'
import {Header,Footer} from '@/ui/Chrome'
import {Hero,Section} from '@/ui/Content'
import {Preview} from '@/ui/Interactive'
import IntakeForm from '@/operations/IntakeForm'
import {Giving,Result} from '@/finance/Giving'
export const dynamic='force-dynamic'
const siteFor=cache(readSite)
type Props={params:Promise<{slug?:string[]}>,searchParams:Promise<{preview?:string}>}
const kindByPath={'/admissions/apply':'admission','/visit/request':'visit','/get-involved/volunteer':'volunteer','/get-involved/partnership':'partnership','/contact':'enquiry'} as const
async function load(props:Props){const path='/'+((await props.params).slug||[]).join('/');const preview=(await props.searchParams).preview==='1';const site=await siteFor(preview);const page=site.pages.find(p=>p.path===path);if(!page)notFound();return {site,path,page,preview}}
export async function generateMetadata(props:Props){const {page,path,preview}=await load(props);return {title:page.title,description:page.description||page.intro,alternates:preview?undefined:{canonical:path},openGraph:{title:page.title,description:page.intro,images:[brandAssets.social]}}}
export default async function Page(props:Props){
 const {site,path,page,preview}=await load(props),t=site.theme
 const kind=kindByPath[path as keyof typeof kindByPath]
 const style={'--ink':t.ink,'--canvas':t.surface,'--action':t.accent,'--body':t.bodySize/16+'rem','--scale':t.headingScale??1,'--weight':t.headingWeight??450,'--duration':(t.motionDuration??300)+'ms'} as CSSProperties
 const admission = path==='/' && !preview ? await admissionAction() : undefined
 const controlled = kind || path==='/donate' || path==='/donate/result'
 const workflow = preview ? controlled && <p className="wrap draft-form">Forms and checkout are paused in this private preview.</p> : <>{kind&&<div className="wrap workflow"><IntakeForm kind={kind}/></div>}{path==='/donate'&&<div className="wrap workflow"><Giving/></div>}{path==='/donate/result'&&<div className="wrap workflow"><Result/></div>}</>
 return <div className="foundation" data-palette={t.palette} data-font={t.font} data-density={t.density} data-motion={t.motion} style={style}>
   <a className="skip" href="#content">Skip to content</a>{preview&&<Preview/>}<Header site={site} path={path}/>
   <main id="content" tabIndex={-1}><Breadcrumbs path={path} pages={site.pages}/>{preview?<LiveContent page={page} theme={t}>{workflow}</LiveContent>:<>
     <Hero page={page} home={path==='/'} admission={admission}/>{workflow}{page.sections.map((s,i)=><Section s={s} theme={t} admission={admission} key={s.id||i}/>)}
   </>}</main><Footer site={site}/>
 </div>
}
