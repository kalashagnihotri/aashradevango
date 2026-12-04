'use client'

import {useEffect,useRef} from 'react'
import {Menu} from 'lucide-react'

export function MenuPanel({links}:{links:{href:string,label:string}[]}) {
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
  const menu = new Map([...links,{label:'Plan a visit',href:'/visit'},{label:'Contact',href:'/contact'},{label:'Support our work',href:'/support'}].map(link => [link.href,link.label]))
  return <details className="mobile-menu" ref={details}>
    <summary ref={summary} className="menu-toggle" aria-label="Navigation menu"><Menu aria-hidden="true"/></summary>
    <nav aria-label="Mobile navigation">{[...menu].map(([href,label])=><a href={href} key={href}>{label}</a>)}</nav>
  </details>
}
