import type { Metadata } from 'next'
import { brandAssets } from '@/content/assets'
import './concepts.css'

export const metadata: Metadata = {
  title: { default: 'Aashrayalaya design previews', template: '%s · Aashrayalaya' },
  robots: { index: false, follow: false },
  icons: { icon: brandAssets.icon },
}

export default function ConceptLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
