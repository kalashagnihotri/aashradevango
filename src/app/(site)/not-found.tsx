import { defaultTheme } from '@/cms/types'
import { readPublishedSite } from '@/cms/read'
import { foundationTheme } from '@/ui/foundation-theme'

export default async function NotFound() {
  const site = await readPublishedSite().catch(() => null)
  return <div className="foundation" {...foundationTheme(defaultTheme)}>
    <main className="wrap office">
      <h1>Page unavailable</h1>
      <p>This page may have moved or may be awaiting publication.</p>
      <nav className="button-row" aria-label="Find another page">
        {site?.pages.some(page => page.path === '/sitemap') && <a className="primary" href="/sitemap">Browse all pages</a>}
        <a className="text-link" href="/">Return home</a>
      </nav>
    </main>
  </div>
}
