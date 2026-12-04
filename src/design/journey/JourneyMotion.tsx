'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { StoryProgress } from './StoryProgress'
import { MotionPermission } from './motion-permission'

export function JourneyMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    const page = root.current
    if (!page) return
    const preference = matchMedia('(prefers-reduced-motion: no-preference)')
    const dataSaver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    let cleanup: (() => void) | undefined
    let revision = 0

    function update() {
      const attempt = ++revision
      cleanup?.()
      cleanup = undefined
      const ready = preference.matches && !dataSaver
      setAvailable(ready)
      if (!ready || paused) return

      import('./journey-timelines').then(({ stageJourney }) => {
        if (attempt !== revision || !page) return
        cleanup = stageJourney(page)
      }).catch(() => {
        if (attempt === revision) setAvailable(false)
      })
    }

    update()
    preference.addEventListener('change', update)
    return () => {
      revision++
      cleanup?.()
      preference.removeEventListener('change', update)
    }
  }, [paused])

  const Icon = paused ? Play : Pause
  return <MotionPermission.Provider value={available && !paused}><div ref={root} className="concept journey" data-motion-profile="standard">
      {available && !paused && <StoryProgress />}
      {children}
      {available && <button className="journey-motion-toggle" type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}>
        <Icon size={16} aria-hidden="true" /> Still view
      </button>}
  </div></MotionPermission.Provider>
}
