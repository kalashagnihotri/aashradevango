'use client'

export default function SiteError({ reset }: { reset: () => void }) {
  return <main className="wrap office">
    <h1>This page is temporarily unavailable</h1>
    <p>Try loading the page again or return to the homepage.</p>
    <div className="button-row">
      <button className="primary" onClick={reset}>Try again</button>
      <a className="text-link" href="/">Return home</a>
    </div>
  </main>
}
