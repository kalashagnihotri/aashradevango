import { defaultTheme } from '@/cms/types'
import { foundationTheme } from '@/ui/foundation-theme'

export default function NotFound() {
  return <div className="foundation" {...foundationTheme(defaultTheme)}>
    <main className="wrap office">
      <h1>Page unavailable</h1>
      <p>This page may have moved or may be awaiting publication.</p>
      <nav className="button-row" aria-label="Find another page">
        <a className="primary" href="/sitemap">Browse all pages</a>
        <a className="text-link" href="/">Return home</a>
      </nav>
    </main>
  </div>
}
