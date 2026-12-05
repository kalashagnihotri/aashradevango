'use client'

import { useAuth, usePreferences, useTheme } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'

const preferenceKey = 'staff-admin-theme'
type Appearance = 'auto' | 'light' | 'dark'

function isAppearance(value: unknown): value is Appearance {
  return value === 'auto' || value === 'light' || value === 'dark'
}

export function StaffThemeToggle() {
  const { autoMode, theme, setTheme } = useTheme()
  const { user } = useAuth()
  const { getPreference, setPreference } = usePreferences()
  const changed = useRef(0)
  const stored = useRef<Appearance | undefined>(undefined)
  const [readyStaffID, setReadyStaffID] = useState<number | string>()
  const staffID = user?.id
  const appearance = autoMode ? 'auto' : theme

  // Payload's account screen uses 'auto', which its theme context declaration omits.
  const applyTheme = setTheme as (appearance: Appearance) => void

  useEffect(() => {
    if (staffID === undefined) return
    const whenRequested = changed.current
    let active = true
    void getPreference<unknown>(preferenceKey).then(value => {
      if (!active) return
      stored.current = isAppearance(value) ? value : undefined
      if (stored.current && changed.current === whenRequested) applyTheme(stored.current)
      setReadyStaffID(staffID)
    }).catch(() => undefined)
    return () => { active = false }
  }, [applyTheme, getPreference, staffID])

  useEffect(() => {
    if (staffID === undefined || staffID !== readyStaffID || autoMode === undefined || stored.current === appearance) return
    stored.current = appearance
    void setPreference(preferenceKey, appearance).catch(() => undefined)
  }, [appearance, autoMode, readyStaffID, setPreference, staffID])

  useEffect(() => {
    if (!autoMode) return
    const preferred = window.matchMedia('(prefers-color-scheme: dark)')
    const followSystem = () => applyTheme('auto')
    preferred.addEventListener('change', followSystem)
    return () => preferred.removeEventListener('change', followSystem)
  }, [applyTheme, autoMode])

  return <label className="staff-theme-control">
    <span className="staff-sr-only">Admin theme</span>
    <select className="staff-theme-toggle" title="Admin theme" value={appearance} onChange={event => {
      const value = event.target.value
      if (!isAppearance(value)) return
      changed.current += 1
      applyTheme(value)
    }}>
      <option value="auto">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </label>
}
