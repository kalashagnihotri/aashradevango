import { notFound } from 'next/navigation'
import { Courtyard, Threshold } from '@/design/Homepages'

export const dynamic = 'force-dynamic'

export default async function DesignPage({ params }: { params: Promise<{ concept: string }> }) {
  if (process.env.LOCAL_DEMO !== 'true') notFound()
  const { concept } = await params

  if (concept === 'threshold') return <Threshold />
  if (concept === 'courtyard') return <Courtyard />
  notFound()
}
