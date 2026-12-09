import type { InteriorLayout, PageData, SectionData, Theme } from '@/cms/types'
import { landingNavigation } from '@/content/landing-site'
import { Breadcrumbs, type BreadcrumbPage } from './Breadcrumbs'
import { Hero, Section } from './Content'

const defaultLayouts: Record<string,InteriorLayout> = {
  '/admissions':'guide',
  '/admissions/apply':'guide',
  '/visit':'guide',
  '/visit/request':'guide',
  '/contact':'guide',
  '/donate':'guide',
  '/donate/result':'guide',
  '/get-involved/volunteer':'guide',
  '/get-involved/partnership':'guide',
  '/transparency':'guide',
  '/faq':'directory',
  '/gallery':'directory',
  '/stories':'directory',
  '/events':'directory',
  '/sitemap':'directory',
  '/privacy':'document',
  '/terms':'document',
  '/donation-policy':'document',
  '/accessibility':'document',
  '/safeguarding':'document',
}
const taskPaths = new Set(landingNavigation.slice(1).map(link => link.href))

function sectionAnchor(section: SectionData, index: number) {
  return section.id && /^[a-zA-Z0-9_-]+$/.test(section.id) ? 'section-id-' + section.id : 'section-' + (index + 1)
}

export function InteriorContent({page,pages,theme,studio,children}:{
  page:PageData;pages:BreadcrumbPage[];theme:Theme;studio?:boolean;children?:React.ReactNode
}) {
  const layout = page.interiorLayout ?? defaultLayouts[page.path] ?? 'story'
  const supportStory = page.path === '/support' && layout === 'story'
  const sections = page.sections.map((section,index) => ({section,anchor:sectionAnchor(section,index)}))
  const showContents = sections.length > 0 && (page.contentsNavigation === 'show' ||
    (page.contentsNavigation !== 'hide' && (sections.length >= 3 || (layout === 'document' && sections.length > 1))))
  const taskPage = Boolean(children) && taskPaths.has(page.path)
  const hero = <Hero page={page} home={false} studio={studio}/>

  return <div className={supportStory ? 'interior support-interior' : 'interior'} data-interior-layout={layout}>
    <Breadcrumbs page={page} pages={pages}/>
    {taskPage ? <div className="task-layout wrap">{hero}<div className="task-content">{children}</div></div> : hero}
    {showContents && <nav className="contents-nav" aria-label="On this page">
      <div className="wrap contents-inner">
        <p>On this page</p>
        <ol>{sections.map(({section,anchor}) => <li key={anchor}><a href={'#'+anchor}>{section.title}</a></li>)}</ol>
      </div>
    </nav>}
    {!taskPage && children}
    <div className="interior-sections">
      {sections.map(({section,anchor})=><Section key={anchor} s={section} theme={theme} anchor={anchor} studioId={studio ? section.id : undefined}/>)}
    </div>
  </div>
}
