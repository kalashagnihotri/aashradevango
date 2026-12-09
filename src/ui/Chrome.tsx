import { brandAssets } from '@/content/assets'
import {HandHeart} from 'lucide-react'
import {MotionControl} from '@/motion/MotionControl'
import { defaultFooterGroups, defaultHeaderAction, type SiteData } from '@/cms/types'
import {MenuPanel} from './MenuPanel'
export function Header({site,path}:{site:SiteData,path:string}){
 const configured = site.headerAction ?? defaultHeaderAction
 const action = 'href' in configured && (!configured.href.startsWith('/') || site.pages.some(page=>page.path===configured.href)) ? configured : undefined
 const customLogo = site.logo === brandAssets.horizontal ? undefined : site.logo
 const links = site.navigation.filter(link => link.href !== action?.href)
 const current = (href:string) => href===path ? 'page' as const : undefined
 return <header className="mast"><div className="wrap mast-in">
   <a className="brand" href="/">{customLogo
     ? <img src={customLogo} alt="Aashrayalaya Seva Foundation" className="brand-custom" width="919" height="211"/>
     : <>
       <span className="website-mark"><img src={brandAssets.websiteIdentity} alt="" width="336" height="309"/></span>
       <span className="website-wordmark">Aashrayalaya <small>Seva Foundation</small></span>
     </>}
   </a>
   <nav className="desktop-nav" aria-label="Primary">{links.map(link=><a aria-current={current(link.href)} key={link.href} href={link.href}>{link.label}</a>)}</nav>
   <div className="mast-actions">
     {action && <a className="primary support mast-cta" href={action.href} aria-current={current(action.href)}><HandHeart size={18} aria-hidden="true"/> {action.label}</a>}
     <MenuPanel links={links} action={action} path={path}/>
   </div>
 </div></header>
}
export function Footer({site}:{site:SiteData}){
 const available = new Set(site.pages.map(page => page.path))
 const footer = (site.footerGroups ?? defaultFooterGroups).map(group => ({
   ...group, links: group.links.filter(item => !item.href.startsWith('/') || available.has(item.href)),
 })).filter(group => group.links.length)
 return <footer className="footer"><div className="wrap">
   <div className="footer-grid"><div><p className="footer-name">Aashrayalaya</p><p>{site.footer}</p></div>
     {footer.map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(({label,href})=><a key={href} href={href}>{label}</a>)}</div>)}
   </div>
   <div className="footer-end">{[['Privacy','/privacy'],['Terms','/terms'],['Giving policy','/donation-policy'],['Accessibility','/accessibility'],['Safeguarding','/safeguarding'],['Site map','/sitemap']].filter(([,href])=>available.has(href)).map(([label,href])=><a href={href} key={href}>{label}</a>)}
   <MotionControl intensity={site.theme.motion}/></div>
 </div></footer>
}
