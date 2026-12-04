import type { PageData } from '@/cms/types'

export function Breadcrumbs({ path, pages }: { path: string; pages: PageData[] }) {
  const parts = path.split('/').filter(Boolean)
  if (parts.length < 2) return null
  const parents = parts.slice(0,-1).map((_,i) => pages.find(p => p.path === '/' + parts.slice(0,i+1).join('/'))).filter(Boolean)
  const current = pages.find(p => p.path === path)
  return <nav className="breadcrumbs wrap" aria-label="Breadcrumb">
    <ol><li><a href="/">Home</a></li>
      {parents.map(parent => parent && <li key={parent.path}><a href={parent.path}>{parent.eyebrow || parent.title}</a></li>)}
      <li aria-current="page">{current?.eyebrow || current?.title}</li>
    </ol>
  </nav>
}
