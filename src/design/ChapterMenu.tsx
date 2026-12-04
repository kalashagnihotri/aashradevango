'use client'

import { ChevronDown } from 'lucide-react'
import { useRef } from 'react'

export function ChapterMenu({ links }: { links: readonly { href: string; label: string }[] }) {
  const summary = useRef<HTMLElement>(null)
  return <details className="concept-menu" onKeyDown={event => {
    if (event.key !== 'Escape' || !event.currentTarget.open) return
    event.currentTarget.open = false
    summary.current?.focus()
    event.preventDefault()
  }}>
    <summary ref={summary}>Menu <ChevronDown size={17} aria-hidden="true" /></summary>
    <nav aria-label="Homepage chapters">
      {links.map(item => <a href={item.href} key={item.href} onClick={event => {
        const menu = event.currentTarget.closest('details')
        if (menu) menu.open = false
      }}>{item.label}</a>)}
    </nav>
  </details>
}
