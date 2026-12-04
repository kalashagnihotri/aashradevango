import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Journey } from '@/design/journey/Journey'
import './journey.css'
import '@/design/atlas/atlas.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Through the Door' }

export default function JourneyPage() {
  if (process.env.LOCAL_DEMO !== 'true') notFound()
  return <Journey />
}
