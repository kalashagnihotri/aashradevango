import { useEffect, useState } from 'react'
import type { MediaReference, MediaUsage as Usage } from './media-usage'
import styles from './cinematic-media-preview.module.css'

function UsageList({ references, empty }: { references: MediaReference[]; empty: string }) {
  if (!references.length) return <p>{empty}</p>
  return <ul className={styles.references}>
    {references.map(({ href, page, placement, hidden }, index) => <li key={`${href}/${placement}/${index}`}>
      <a href={href}>{page}</a><span>{placement}{hidden ? ' · Hidden in draft' : ''}</span>
    </li>)}
  </ul>
}

export function MediaUsage({ id }: { id: string | number }) {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ page: number; attempt: number; usage?: Usage }>()
  const current = result?.page === page && result.attempt === attempt ? result : undefined

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    async function loadUsage() {
      try {
        const response = await fetch(`/api/media/${encodeURIComponent(id)}/usage?page=${page}`, { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('Usage request failed')
        const usage = await response.json() as Usage
        if (!controller.signal.aborted) setResult({ page, attempt, usage })
      } catch {
        if (!controller.signal.aborted) setResult({ page, attempt })
      }
    }
    void loadUsage()
    return () => controller.abort()
  }, [id, page, attempt, open])

  return <details className={styles.preview} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className={styles.usageSummary}>Media usage</summary>
    {open && <div className={styles.usagePanel} aria-busy={!current}>
      {!current && <p role="status">Loading placements…</p>}
      {current && !current.usage && <>
        <p role="alert">Could not load media usage.</p>
        <button type="button" className={styles.reset} onClick={() => setAttempt(attempt + 1)}>Retry</button>
      </>}
      {current?.usage && <>
        <h4>Saved draft placements</h4>
        <UsageList references={current.usage.draft} empty="No saved draft placements use this asset." />
        {(page > 1 || current.usage.hasNextPage) && <div className={styles.usageNav}>
          <button type="button" className={styles.reset} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span aria-live="polite">Usage list page {page}</span>
          <button type="button" className={styles.reset} disabled={!current.usage.hasNextPage} onClick={() => setPage(page + 1)}>Next</button>
        </div>}
        {current.usage.published && <>
          <h4>Current published placements</h4>
          <UsageList references={current.usage.published} empty="No current published placements use this asset." />
        </>}
      </>}
    </div>}
  </details>
}
