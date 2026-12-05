'use client'

import {useEffect,useRef} from 'react'
import {Menu} from 'lucide-react'

type MenuLink = {href:string;label:string}
export function MenuPanel({links,action,path}:{links:MenuLink[];action?:MenuLink;path:string}) {
  const details = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  useEffect(() => {
    const close = () => { if (details.current) details.current.open = false }
    const layout = matchMedia('(min-width: 940px)')
    function outside(event:PointerEvent) {
      if (event.target instanceof Node && !details.current?.contains(event.target)) close()
    }
    function escape(event:KeyboardEvent) {
      if (event.key === 'Escape' && details.current?.open) { close(); summary.current?.focus() }
    }
    layout.addEventListener('change',close)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return () => {
      layout.removeEventListener('change',close)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
    }
  },[])
  return <details className="mobile-menu" ref={details}>
    <summary ref={summary} className="menu-toggle" aria-label="Navigation menu"><Menu aria-hidden="true"/></summary>
    <nav aria-label="Mobile navigation">{links.map(({href,label})=><a href={href} key={href}
      aria-current={href===path ? 'page' : undefined}>{label}</a>)}
      {action && <a className="mobile-menu-cta" href={action.href} aria-current={action.href===path ? 'page' : undefined}>{action.label}</a>}
    </nav>
  </details>
}
