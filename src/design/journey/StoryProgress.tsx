'use client'

import { useEffect, useRef } from 'react'

export function StoryProgress() {
  const fill = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const bar = fill.current
    if (!bar) return

    let frame = 0
    function update() {
      frame = 0
      const distance = document.documentElement.scrollHeight - innerHeight
      const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0
      if (bar) bar.style.transform = `scaleX(${progress})`
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const size = new ResizeObserver(schedule)
    size.observe(document.body)
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule, { passive: true })
    schedule()
    return () => {
      size.disconnect()
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div className="journey-progress" aria-hidden="true"><span ref={fill} className="journey-progress-fill" /></div>
}
