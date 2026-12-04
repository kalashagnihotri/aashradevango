import { brandAssets } from '@/content/assets'
import {HandHeart} from 'lucide-react'
import {MotionControl} from '@/motion/MotionControl'
import type {SiteData} from '@/cms/types'
import {MenuPanel} from './MenuPanel'
export function Header({site,path}:{site:SiteData,path:string}){
 const navigation = site.navigation.some(item => item.href === '/contact') || !site.pages.some(page => page.path === '/contact')
   ? site.navigation : [...site.navigation,{label:'Contact',href:'/contact'}]
 return <header className="mast"><div className="wrap mast-in"><a className="brand" href="/" aria-label="Aashrayalaya Seva Foundation home"><img src={site.logo || brandAssets.horizontal} alt="Aashrayalaya Seva Foundation" className="brand-custom" width="919" height="211"/></a>
 <nav className="desktop-nav" aria-label="Primary">{navigation.map(l=><a aria-current={(l.href===path || (l.href!=='/' && path.startsWith(l.href+'/')))?'page':undefined} key={l.href} href={l.href}>{l.label}</a>)}</nav>
 <div className="mast-actions"><a className="primary support" href="/support"><HandHeart size={18} aria-hidden="true"/> Support our work</a><MenuPanel links={navigation}/></div></div></header>
}
export function Footer({site}:{site:SiteData}){
 const groups=[['Foundation',['Our story','/about'],['Our mission','/mission'],['Life at Aashrayalaya','/life'],['Gallery','/gallery'],['Stories & events','/stories']],['Find support',['Care & facilities','/care'],['Admissions','/admissions'],['Visit','/visit'],['FAQs','/faq'],['Contact','/contact']],['Get involved',['Volunteer','/get-involved/volunteer'],['Partnerships','/get-involved/partnership'],['Giving','/support'],['Transparency','/transparency']]]
 const footer = site.footerGroups ?? groups.map(([title,...links])=>({title:String(title),links:links.map(([label,href])=>({label,href}))}))
 const available = new Set(site.pages.map(page => page.path))
 return <footer className="footer"><div className="wrap">
   <div className="footer-grid"><div><p className="footer-name">Aashrayalaya</p><p>{site.footer}</p></div>
     {footer.map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.filter(item => !item.href.startsWith('/') || available.has(item.href)).map(({label,href})=><a key={href} href={href}>{label}</a>)}</div>)}
   </div>
   <div className="footer-end">{[['Privacy','/privacy'],['Terms','/terms'],['Giving policy','/donation-policy'],['Accessibility','/accessibility'],['Safeguarding','/safeguarding'],['Site map','/sitemap']].filter(([,href])=>available.has(href)).map(([label,href])=><a href={href} key={href}>{label}</a>)}
   <MotionControl intensity={site.theme.motion}/></div>
 </div></footer>
}
