'use client'
import { useState } from 'react'

interface Props {
  revision:number
  draftChecksum?: string
  history: { revision:number; checksum:string }[]
}
export default function ReleaseControls({revision,draftChecksum,history}: Props) {
  const [source,setSource] = useState('')
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [done,setDone] = useState(false)
  async function submit(action:'rollback'|'publish') {
    if (busy || done) return
    const selection = history.find(item => item.revision === Number(source))
    if (!window.confirm(action === 'publish' ? 'Publish the current working copy of the entire website?' : 'Restore this earlier site release?')) return
    setBusy(true)
    try {
      const response = await fetch('/api/site-release-action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        action, revision, checksum:action === 'publish' ? draftChecksum : selection?.checksum,
        source:selection?.revision,
      })})
      const result = await response.json()
      if (!response.ok) throw new Error(result.errors?.[0]?.message || 'The release could not be saved. Reload and review the working copy.')
      setMessage('Release ' + result.revision + ' is active.'); setDone(true)
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The release could not be saved.') }
    finally { setBusy(false) }
  }
  return <div className="release-controls">
    <button className="staff-publish-button" type="button" disabled={!draftChecksum || busy || done} onClick={() => submit('publish')}>Publish reviewed site</button>
    {history.length > 0 && <><label>Earlier release <select value={source} onChange={e => setSource(e.target.value)}>
      <option value="">Choose a release</option>{history.map(row => <option key={row.revision} value={row.revision}>Release {row.revision}</option>)}
    </select></label><button type="button" disabled={!source || busy || done} onClick={() => submit('rollback')}>Restore release</button></>}
    <span role="status" data-state={busy ? 'review' : done ? 'current' : message ? 'error' : undefined} className="staff-publish-status">{busy ? 'Saving the release…' : message}</span>
    {done && <a href="/admin">Refresh dashboard</a>}
  </div>
}
