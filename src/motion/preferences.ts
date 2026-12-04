'use client'

import { useSyncExternalStore } from 'react'

const preferenceKey = 'aashrayalaya-motion'
const changeEvent = 'aashrayalaya-motion-change'
const reduceQuery = '(prefers-reduced-motion: reduce)'
const desktopQuery = '(min-width: 900px) and (pointer: fine)'

let inMemoryStill = false
type Preference = 'system' | 'still' | 'enabled'
function snapshot(): Preference {
  if (matchMedia(reduceQuery).matches) return 'system'
  try { if (localStorage.getItem(preferenceKey) === 'still') return 'still' } catch {}
  return inMemoryStill ? 'still' : 'enabled'
}
function subscribe(callback: () => void) {
  const media = matchMedia(reduceQuery)
  media.addEventListener('change',callback)
  window.addEventListener('storage',callback)
  window.addEventListener(changeEvent,callback)
  return () => {
    media.removeEventListener('change',callback)
    window.removeEventListener('storage',callback)
    window.removeEventListener(changeEvent,callback)
  }
}
const serverSnapshot = () => null
export function useMotionPreference() {
  return useSyncExternalStore(subscribe,snapshot,serverSnapshot)
}
export function setStill(still: boolean) {
  inMemoryStill = still
  try { localStorage.setItem(preferenceKey,still ? 'still' : 'enabled') } catch {}
  window.dispatchEvent(new Event(changeEvent))
}
function subscribeDesktop(callback: () => void) {
  const media = matchMedia(desktopQuery)
  media.addEventListener('change',callback)
  return () => media.removeEventListener('change',callback)
}
function desktopSnapshot() {
  const info = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  return matchMedia(desktopQuery).matches && !info.connection?.saveData && (info.deviceMemory ?? 4) >= 4
}
export function useDesktopMotion() {
  return useSyncExternalStore(subscribeDesktop,desktopSnapshot,()=>false)
}
