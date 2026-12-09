'use client'

import { useAuth, useDocumentInfo } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'
import { choices, dayInIndia, kinds, label, nextStatuses, notes, queues, reasons, titles, type Kind } from './model'
import style from './staff.module.css'

function useStaffView<T>(url: string) {
  const [data, setData] = useState<T>(), [message, setMessage] = useState(''), [pending, setPending] = useState(false)
  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const r = await fetch(url, { cache: 'no-store', signal })
      const body = await r.json()
      if (!r.ok) throw new Error(body.message || 'Unable to load the staff view.')
      if (!signal?.aborted) { setData(body); setMessage('') }
    } catch (err) { if (!signal?.aborted) setMessage(err instanceof Error ? err.message : 'Unable to load the staff view.') }
  }, [url])
  useEffect(() => { const controller = new AbortController(); void refresh(controller.signal); return () => controller.abort() }, [refresh])
  async function act(action: Record<string, unknown>) {
    setPending(true); setMessage('')
    try {
      const r = await fetch(url.split('?')[0], { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(action) })
      const body = await r.json()
      if (!r.ok) throw new Error(body.message || 'Unable to save. Refresh the record and retry.')
      window.location.reload()
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Connection interrupted. Refresh to check the record.'); setPending(false) }
  }
  return { data, message, pending, act }
}

type CaseView = {
  revision: number; status: string; mode: string; assignee?: number; viewer: number; operators: number[];
  preferredDate?: string; window?: string; events: { event: string; detail?: string; fromStatus?: string; toStatus?: string; createdAt: string }[]
}
export function CasePanel() {
  const { user } = useAuth()
  const { id, collectionSlug } = useDocumentInfo()
  const kind = kinds.find((k) => queues[k] === collectionSlug)
  if (!kind || !id || user?.role !== 'operations') return null
  return <CaseControls kind={kind} id={id} />
}
function CaseControls({ kind, id }: { kind: Kind; id: string | number }) {
  const { data, message, pending, act } = useStaffView<CaseView>('/api/intake/staff/case?kind=' + kind + '&id=' + encodeURIComponent(id))
  const [assignee, setAssignee] = useState(''), [note, setNote] = useState(''), [status, setStatus] = useState('')
  const [reason, setReason] = useState(''), [humanReview, setReview] = useState(false)
  const [date, setDate] = useState(''), [window, setWindow] = useState('')
  if (!data) return <p role="status">{message || 'Loading case actions…'}</p>
  const dispatch = (more: Record<string, unknown>) => void act({ id, kind, revision: data.revision, ...more })
  const statuses = nextStatuses(kind, data.status, data.mode).filter((s) => s !== 'assigned' || data.status !== 'new')
  const needsReview = ['accepted','declined','approved','confirmed'].includes(status)
  const needsSchedule = kind === 'visit' && ['proposed','confirmed'].includes(status)
  const options = (items: string[]) => <><option value="">Choose an option</option>{items.map((i) => <option key={i} value={i}>{label(i)}</option>)}</>
  return <section className={style.panel}>
    <h3>Case actions</h3>
    <p>Current status: {label(data.status)}. Assigned to {data.assignee ? 'staff ' + data.assignee : 'nobody'}.</p>
    {message && <p role="alert">{message} <button type="button" onClick={() => location.reload()}>Refresh record</button></p>}
    <fieldset disabled={pending}><legend>Assignment</legend>
      <label>Coordinator<select value={assignee || data.viewer} onChange={(e) => setAssignee(e.target.value)}>{data.operators.map((op) => <option key={op} value={op}>{op === data.viewer ? 'Myself' : 'Staff ' + op}</option>)}</select></label>
      <button type="button" disabled={String(data.assignee) === String(assignee || data.viewer) || ['archived','closed'].includes(data.status)} onClick={() => dispatch({ action: 'assign', assigneeId: assignee || data.viewer })}>Assign case</button>
    </fieldset>
    <fieldset disabled={pending}><legend>Internal sample note</legend>
      <label>Note<select value={note} onChange={(e) => setNote(e.target.value)}>{options(notes)}</select></label>
      <button disabled={!note} type="button" onClick={() => dispatch({ action: 'note', note })}>Add note</button>
    </fieldset>
    {statuses.length > 0 && <fieldset disabled={pending || data.assignee !== data.viewer}><legend>Change status</legend>
      {data.assignee !== data.viewer && <p>Assign the case to yourself to make a status decision.</p>}
      <label>Next status<select value={status} onChange={(e) => { setStatus(e.target.value); setReview(false) }}>{options(statuses)}</select></label>
      <label>Reason<select value={reason} onChange={(e) => setReason(e.target.value)}>{options(reasons)}</select></label>
      {needsSchedule && <>
        <label>Visit date in India<input type="date" min={dayInIndia(1)} max={dayInIndia(30)} value={date || data.preferredDate || ''} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Visit time in India<select value={window || data.window || ''} onChange={(e) => setWindow(e.target.value)}>{options(choices.visit[0].options)}</select></label>
      </>}
      {needsReview && <label><input type="checkbox" checked={humanReview} onChange={(e) => setReview(e.target.checked)} /> I reviewed this sample decision and approve its simulated notification.</label>}
      <button type="button" disabled={!status || !reason || (needsReview && !humanReview)} onClick={() => dispatch({ action: 'transition', status, reason, humanReview, date: date || data.preferredDate, window: window || data.window })}>Update status</button>
    </fieldset>}
    <h3>History</h3><ol>{data.events.map((e, i) => <li key={i}><b>{e.event}</b> {e.fromStatus && label(e.fromStatus) + ' → '}{e.toStatus && label(e.toStatus)}
      {e.detail && <p>{e.detail}</p>}<small>{new Date(e.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</small></li>)}</ol>
  </section>
}

export function OutboxPanel() {
  const { id } = useDocumentInfo()
  const { data, message, pending, act } = useStaffView<{ status: string; attempts: number }>('/api/intake/staff/outbox?id=' + encodeURIComponent(id || ''))
  if (!data) return <p role="status">{message || 'Loading sample notification…'}</p>
  const send = (result: string) => void act({ id, result, attempts: data.attempts })
  return <section className={style.panel}><h3>Simulated delivery</h3><p>Local delivery status: {label(data.status)}. No external message is sent.</p>
    {message && <p role="alert">{message}</p>}
    <div className={style.buttons}>{data.status === 'dead_letter' ? <button type="button" disabled={pending} onClick={() => send('requeue')}>Return to queue</button> :
      data.status !== 'delivered' && <><button type="button" disabled={pending} onClick={() => send('delivered')}>Simulate delivery</button><button type="button" disabled={pending} onClick={() => send('failure')}>Simulate delivery failure</button></>}</div>
  </section>
}

export function ReportsPanel() {
  const { data, message } = useStaffView<{ rows: {kind: Kind; total: number; new: number}[]; notifications: {status: string; count: number}[] }>('/api/intake/staff/reports')
  if (!data) return <p role="status">{message || 'Loading intake counts…'}</p>
  return <section className={style.panel}><h3>Fictional requests</h3>
    <table><caption>Local demonstration queues</caption><thead><tr><th scope="col">Queue</th><th scope="col">New</th><th scope="col">All statuses</th></tr></thead>
      <tbody>{data.rows.map((r) => <tr key={r.kind}><th scope="row">{titles[r.kind]}</th><td>{r.new}</td><td>{r.total}</td></tr>)}</tbody></table>
    <h3>Simulated notifications</h3><dl>{data.notifications.map((r) => <div key={r.status}><dt>{label(r.status)}</dt><dd>{r.count}</dd></div>)}</dl>
  </section>
}
