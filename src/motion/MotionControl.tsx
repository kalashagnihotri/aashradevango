'use client'

import { useEffect, useRef } from 'react'
import { setStill, useDesktopMotion, useMotionPreference } from './preferences'

export function MotionControl({ intensity }: { intensity: string }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const preference = useMotionPreference()
  const desktop = useDesktopMotion()
  const enabled = preference === 'enabled' && intensity !== 'off'

  useEffect(() => {
    const shell = anchor.current?.closest<HTMLElement>('.foundation')
    if (!shell || !enabled) return
    shell.dataset.motionEnabled = 'true'
    return () => { delete shell.dataset.motionEnabled }
  },[enabled])

  useEffect(() => {
    const shell = anchor.current?.closest<HTMLElement>('.foundation')
    if (!shell || !enabled || !desktop || !('IntersectionObserver' in window)) return
    const candidates = shell.querySelectorAll<HTMLElement>(
      'main [data-editorial-motion="imageReveal"], main [data-editorial-motion="headlineAccent"], main [data-editorial-motion="depth"]',
    )
    const cleanups: (() => void)[] = []
    let active = true
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        void import('./editorial').then(({ animateChapter }) => {
          if (!active || !entry.target.isConnected) return
          cleanups.push(animateChapter(entry.target as HTMLElement,intensity))
        }).catch(() => { /* The editorial content is already visible. */ })
      }
    },{rootMargin:'120px'})
    candidates.forEach(chapter => observer.observe(chapter))
    return () => {
      active = false
      observer.disconnect()
      cleanups.forEach(cleanup => cleanup())
    }
  },[desktop,enabled,intensity])

  return <span ref={anchor} className="motion-preference">
    {intensity !== 'off' && preference !== null && (preference === 'system'
      ? <span>Motion reduced by device setting</span>
      : <button type="button" aria-pressed={preference === 'still'} onClick={()=>setStill(preference !== 'still')}>Reduce motion</button>)}
  </span>
}
