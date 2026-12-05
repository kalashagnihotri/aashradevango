'use client'

import { useEffect, useRef } from 'react'
import { setStill, useDesktopMotion, useMotionPreference } from './preferences'
import { useAppearanceTheme } from '@/ui/FoundationAppearance'

export function MotionControl({ intensity: savedIntensity }: { intensity: string }) {
  const intensity = useAppearanceTheme()?.motion ?? savedIntensity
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
    const cleanups: (() => void)[] = []
    let active = true
    let version = 0
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        const observedVersion = version
        void import('./editorial').then(({ animateChapter }) => {
          if (!active || observedVersion !== version || !entry.target.isConnected) return
          cleanups.push(animateChapter(entry.target as HTMLElement,intensity))
        }).catch(() => { /* The editorial content is already visible. */ })
      }
    },{rootMargin:'120px'})
    const observe = () => {
      version += 1
      observer.disconnect()
      cleanups.splice(0).forEach(cleanup => cleanup())
      shell.querySelectorAll<HTMLElement>(
        'main [data-editorial-motion="imageReveal"], main [data-editorial-motion="headlineAccent"], main [data-editorial-motion="depth"]',
      ).forEach(chapter => observer.observe(chapter))
    }
    observe()
    const studio = new URLSearchParams(location.search)
    if (studio.get('preview') === '1' && studio.has('studio')) shell.addEventListener('studio-page-motion',observe)
    return () => {
      active = false
      observer.disconnect()
      cleanups.forEach(cleanup => cleanup())
      shell.removeEventListener('studio-page-motion',observe)
    }
  },[desktop,enabled,intensity])

  return <span ref={anchor} className="motion-preference">
    {intensity !== 'off' && preference !== null && (preference === 'system'
      ? <span>Motion reduced by device setting</span>
      : <button type="button" aria-pressed={preference === 'still'} onClick={()=>setStill(preference !== 'still')}>Reduce motion</button>)}
  </span>
}
