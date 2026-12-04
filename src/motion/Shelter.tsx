'use client'

import { useEffect, useRef, useState } from 'react'
import { useDesktopMotion, useMotionPreference } from './preferences'

const still = '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp'

export function Shelter({motion,poster,alt,caption}:{
  motion:string;poster?:string;alt?:string;caption?:string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [manual,setManual] = useState(false)
  const [ready,setReady] = useState(false)
  const preference = useMotionPreference()
  const desktop = useDesktopMotion()

  useEffect(() => {
    const host = ref.current
    const chapter = host?.closest<HTMLElement>('.chapter-shelter')
    if (!host || !chapter || manual || motion === 'off' || preference !== 'enabled' || !desktop || (!('IntersectionObserver' in window) || !('ResizeObserver' in window))) return
    let active = true
    let dispose: (() => void) | undefined
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      void import('./shelter-image').then(({animateShelterImage})=> {
        if (!active) return
        dispose = animateShelterImage(host,chapter,motion)
        setReady(true)
      }).catch(()=>{if (active) setReady(false)})
    },{rootMargin:'120px'})
    observer.observe(host)
    return () => {
      active = false
      observer.disconnect()
      dispose?.()
      setReady(false)
    }
  },[desktop,manual,motion,preference])

  return <figure className="shelter">
    <div ref={ref} className="shelter-image-frame" data-ready={ready && !manual}>
      <img className="shelter-poster" src={poster || still} alt={alt || 'Symbolic illustration of an open doorway between layered hills'} width="531" height="332" loading="lazy"/>
    </div>
    <figcaption>{caption || 'Concept illustration · The Shelter'}</figcaption>
    {(ready || manual) && desktop && motion !== 'off' && preference === 'enabled' &&
      <button type="button" className="still" onClick={()=>setManual(!manual)}>{manual ? 'Enable image motion' : 'Use still illustration'}</button>}
  </figure>
}
