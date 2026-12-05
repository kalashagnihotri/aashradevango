'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Theme } from '@/cms/types'
import { validateTheme } from '@/cms/validate'
import { foundationTheme } from './foundation-theme'

const Appearance = createContext<Theme | undefined>(undefined)
export const useAppearanceTheme = () => useContext(Appearance)

export default function FoundationAppearance({theme,children}:{theme:Theme;children:ReactNode}) {
  const [override,setOverride] = useState<Theme>()
  useEffect(() => {
    const parent = window.parent
    if (parent === window) return
    function apply(event:MessageEvent) {
      if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'studio-appearance-theme') return
      try {
        setOverride(validateTheme(event.data.theme,false))
        parent.postMessage({type:'studio-appearance-applied',ok:true},location.origin)
      } catch {
        parent.postMessage({type:'studio-appearance-applied',ok:false},location.origin)
      }
    }
    const keepOnPage = (event:MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]')
      if (anchor && !anchor.getAttribute('href')?.startsWith('#')) event.preventDefault()
    }
    window.addEventListener('message',apply)
    window.addEventListener('click',keepOnPage,true)
    window.addEventListener('auxclick',keepOnPage,true)
    parent.postMessage({type:'studio-appearance-ready'},location.origin)
    return () => {
      window.removeEventListener('message',apply)
      window.removeEventListener('click',keepOnPage,true)
      window.removeEventListener('auxclick',keepOnPage,true)
    }
  },[])
  const current = override ?? theme
  return <Appearance.Provider value={current}>
    <div className="foundation" {...foundationTheme(current)}>{children}</div>
  </Appearance.Provider>
}
