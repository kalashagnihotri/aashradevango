import type { PageData } from '@/cms/types'

export type BreadcrumbPage = Pick<PageData,'path'|'breadcrumbLabel'|'eyebrow'|'title'>
const label = (page:BreadcrumbPage) => page.breadcrumbLabel || page.eyebrow || page.title
export function Breadcrumbs({ page, pages }: { page:PageData; pages:BreadcrumbPage[] }) {
  const parts = page.path.split('/').filter(Boolean)
  if (parts.length === 0) return null
  const parents = parts.slice(0,-1).map((_,i) => pages.find(p => p.path === '/' + parts.slice(0,i+1).join('/'))).filter(Boolean)
  return <nav className="breadcrumbs wrap" aria-label="Breadcrumb">
    <ol><li><a href="/">Home</a></li>
      {parents.map(parent => parent && <li key={parent.path}><a href={parent.path}>{label(parent)}</a></li>)}
      <li aria-current="page">{label(page)}</li>
    </ol>
  </nav>
}
