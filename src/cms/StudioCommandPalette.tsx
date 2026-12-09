'use client'

import { Link } from '@payloadcms/ui'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

export type StudioDestination = {
  href: string
  label: string
  group: string
  keywords?: string
}

function readRecent(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function remember(key: string, href: string) {
  try {
    const recent = [href, ...readRecent(key).filter(item => item !== href)].slice(0, 5)
    localStorage.setItem(key, JSON.stringify(recent))
  } catch {
    // Search remains available when browser storage is disabled.
  }
}

export function StudioSidebar({ destinations }: { destinations: StudioDestination[] }) {
  const pathname = usePathname()
  const title = useId()
  return <section className="staff-studio-nav" aria-labelledby={title}>
    <h2 id={title}>{destinations[0]?.group}</h2>
    <ul>{destinations.map(destination => {
      const active = pathname === destination.href || pathname.startsWith(destination.href + '/')
      return <li key={destination.href}>
        <Link href={destination.href} prefetch={false} aria-current={active ? 'page' : undefined}>
          {destination.label}
        </Link>
      </li>
    })}</ul>
  </section>
}

export function StudioCommandPalette({ destinations, staffID }: { destinations: StudioDestination[]; staffID: string }) {
  const title = useId()
  const searchLabel = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  const pathname = usePathname()
  const storageKey = 'aashrayalaya:admin-recent:' + staffID

  const openSearch = useCallback(() => {
    if (dialog.current?.open) return
    setQuery('')
    setRecent(readRecent(storageKey))
    dialog.current?.showModal()
    input.current?.focus()
  }, [storageKey])

  useEffect(() => {
    if (destinations.some(destination => destination.href === pathname)) remember(storageKey, pathname)
  }, [destinations, pathname, storageKey])

  useEffect(() => {
    setReady(true)
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      if (dialog.current?.open) dialog.current.close()
      else openSearch()
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [openSearch])

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results = destinations.filter(destination => {
    const text = [destination.label, destination.group, destination.keywords].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  const recentDestinations = terms.length ? [] : recent.flatMap(href =>
    results.filter(destination => destination.href === href),
  )
  const remaining = results.filter(destination => !recentDestinations.includes(destination))

  function handleNavigation(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      dialog.current?.close()
      return
    }
    const links = Array.from(list.current?.querySelectorAll('a') ?? [])
    const current = links.findIndex(link => link === event.target)
    if (event.target === input.current && event.key === 'Enter' && links.length) {
      event.preventDefault()
      links[0].click()
    }
    if (event.key === 'ArrowDown' && (current >= 0 || event.target === input.current)) {
      event.preventDefault()
      links[Math.min(current + 1, links.length - 1)]?.focus()
    }
    if (event.key === 'ArrowUp' && current >= 0) {
      event.preventDefault()
      if (current === 0) input.current?.focus()
      else links[current - 1].focus()
    }
  }

  return <>
    <span className="staff-command-entry">
      <button className="staff-command-trigger" type="button" aria-label="Search admin" aria-haspopup="dialog" disabled={!ready}
        aria-keyshortcuts="Control+K Meta+K" title="Search admin (Ctrl or Command + K)" onClick={openSearch}>
        <Search size={17} aria-hidden="true" /><span>Search</span>
      </button>
      <kbd aria-hidden="true">Ctrl / ⌘ K</kbd>
    </span>
    <dialog ref={dialog} className="staff-command" aria-labelledby={title} onKeyDown={handleNavigation}>
      <header>
        <h2 id={title}>Search admin</h2>
        <form method="dialog">
          <button type="submit" aria-label="Close search"><X size={18} aria-hidden="true" /></button>
        </form>
      </header>
      <label className="staff-sr-only" htmlFor={searchLabel}>Search destinations</label>
      <input ref={input} id={searchLabel} type="search" value={query}
        onChange={event => setQuery(event.target.value)} placeholder="Search pages, settings and actions" autoComplete="off" />
      {results.length === 0 && <p role="status">No destinations match your search.</p>}
      <ul ref={list}>
        {[...recentDestinations, ...remaining].map((destination, index) => <li key={destination.href}>
          <Link href={destination.href} prefetch={false} onClick={() => {
            remember(storageKey, destination.href)
            dialog.current?.close()
          }}>
            <span>{destination.label}</span>
            <small>{index < recentDestinations.length ? 'Recent · ' : ''}{destination.group}</small>
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </li>)}
      </ul>
    </dialog>
  </>
}
