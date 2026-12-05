'use client'

import { useTheme } from '@payloadcms/ui'
import { Moon } from 'lucide-react'

export function StaffThemeToggle() {
  const { theme, setTheme } = useTheme()
  const dark = theme === 'dark'
  return <button className="staff-theme-toggle" type="button" aria-label="Dark mode" aria-pressed={dark}
    onClick={() => setTheme(dark ? 'light' : 'dark')} title={dark ? 'Use light mode' : 'Use dark mode'}>
    <Moon size={17} aria-hidden="true"/><span>Dark mode</span>
  </button>
}
