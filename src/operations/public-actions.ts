import { cache } from 'react'
import { database } from './http'
import { localDemo, policy } from './storage'

export const admissionAction = cache(async () => {
  const information = { href: '/admissions', label: 'Explore admissions' }
  if (!localDemo()) return information
  try {
    const {mode} = await policy(await database(), 'admission')
    if (mode === 'interest_open') return { href: '/admissions/apply', label: 'Try an interest form' }
    if (mode === 'application_open') return { href: '/admissions/apply', label: 'Try an example application' }
  } catch {
    return information
  }
  return information
})
