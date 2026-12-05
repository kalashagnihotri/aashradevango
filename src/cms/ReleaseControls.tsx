'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ReleaseAction, ReleaseIssue, ReleaseRecord, ReleaseReview } from './release-review'
import styles from './release-controls.module.css'

interface Props {
  revision: number
  history: ReleaseRecord[]
}

type Selection = { action: 'publish' } | { action: 'rollback'; source: number }
type Reviewed = ReleaseReview & { selection: Selection }
type Notice = ReleaseIssue & { conflict?: boolean }

class ReleaseRequestError extends Error {
  constructor(readonly issue: Notice) { super(issue.message) }
}

async function requestRelease<T>(body: object): Promise<T> {
  const response = await fetch('/api/site-release-action', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => undefined)
  if (!response.ok || !result) {
    const issue: ReleaseIssue | undefined = result?.errors?.[0]
    throw new ReleaseRequestError({ ...issue, message: issue?.message || 'The server could not confirm the request. Check the current release before trying again.',
      conflict: response.status === 409 })
  }
  return result as T
}

const releaseTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })

function ReleaseTime({ value }: { value?: string | null }) {
  if (!value) return '—'
  return <time dateTime={value}>{releaseTime.format(new Date(value))} IST</time>
}

function IssueLink({ issue }: { issue: ReleaseIssue }) {
  return issue.href && issue.linkLabel ? <a href={issue.href}>{issue.linkLabel}</a> : null
}

function ReviewSummary({ review }: { review: Reviewed }) {
  const rollback = review.selection.action === 'rollback'
  return <>
    <p>Validation passed for {review.pageCount} {review.pageCount === 1 ? 'page' : 'pages'} and {review.mediaCount} referenced Media Library {review.mediaCount === 1 ? 'asset' : 'assets'}.</p>
    {review.matchesLive
      ? <p>{rollback ? 'This release has the same website content as the live release.' : 'The saved draft matches the live release.'}</p>
      : <details className={styles.details} open={review.changes.length <= 8}>
        <summary>{review.changes.length ? `Changes to the live website (${review.changes.length})` : 'Changes to the live website'}</summary>
        {review.changes.length === 0 ? <p>There are no differences in the displayed fields.</p> : <ul className={styles.changes}>
          {review.changes.map(change => <li key={change.publicPath ? `page:${change.publicPath}` : `setting:${change.title}`}>
            <div><strong>{change.title}</strong> {change.publicPath && <span className={styles.path}>{change.publicPath}</span>}</div>
            <span className={styles.changeStatus}>{change.status}</span>
            {change.details?.length ? <span>{change.details.join(', ')}</span> : null}
            {change.publicPath && <div className={styles.links}>
              {change.status !== 'Added' && <a href={change.publicPath} target="_blank" rel="noreferrer">Live page</a>}
              {!rollback && change.status !== 'Removed' && <a href={change.publicPath === '/' ? '/cinematic/homepage?preview=1' : `${change.publicPath}?preview=1`}
                target="_blank" rel="noreferrer">Saved draft</a>}
            </div>}
          </li>)}
        </ul>}
      </details>}
    {review.warnings.length > 0 && <div className={styles.warnings}>
      <h5>Review warnings</h5>
      <ul>{review.warnings.map(warning => <li key={warning.href ?? warning.message}>{warning.message} <IssueLink issue={warning} /></li>)}</ul>
    </div>}
  </>
}

export default function ReleaseControls({ revision, history }: Props) {
  const router = useRouter()
  const reviewId = useId()
  const dialogId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const status = useRef<HTMLParagraphElement>(null)
  const errorBox = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const [source, setSource] = useState('')
  const [busy, setBusy] = useState<'review' | ReleaseAction>()
  const [notice, setNotice] = useState<Notice>()
  const [reviewed, setReviewed] = useState<Reviewed>()
  const [receipt, setReceipt] = useState<ReleaseRecord>()
  const currentRevision = Math.max(revision, receipt?.revision ?? 0)
  const records = receipt && !history.some(record => record.revision === receipt.revision) ? [receipt, ...history] : history
  const older = records.filter(record => record.revision < currentRevision)
  const review = reviewed?.revision === currentRevision ? reviewed : undefined
  const selection = review?.selection
  const rollbackSource = selection?.action === 'rollback' ? selection.source : undefined

  useEffect(() => {
    if (review) reviewHeading.current?.focus()
  }, [review])
  useEffect(() => {
    if (receipt) status.current?.focus()
  }, [receipt])
  useEffect(() => {
    if (notice) errorBox.current?.focus()
  }, [notice])

  async function submit(nextSelection: Selection, approved?: Reviewed) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(approved ? nextSelection.action : 'review')
    setNotice(undefined)
    setReviewed(undefined)
    try {
      const target = nextSelection.action === 'rollback' ? nextSelection.source : undefined
      if (approved) {
        const release = await requestRelease<ReleaseRecord>({ action: nextSelection.action, revision: approved.revision, checksum: approved.checksum, source: target })
        setReceipt(release)
        setSource('')
        router.refresh()
      } else {
        const result = await requestRelease<ReleaseReview>({ action: `review-${nextSelection.action}`, revision: currentRevision, source: target })
        setReviewed({ ...result, selection: nextSelection })
      }
    } catch (error) {
      setNotice(error instanceof ReleaseRequestError ? error.issue : { message: 'The request could not be confirmed. Check your connection and the current release before trying again.' })
    } finally {
      inFlight.current = false
      setBusy(undefined)
    }
  }

  return <div className={styles.controls}>
    <div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!!busy} aria-controls={reviewId} onClick={() => submit({ action: 'publish' })}>Review saved draft</button>
    </div>
    <p className={`${styles.status} staff-publish-status`} role="status" tabIndex={-1} ref={status}>
      {busy === 'review' ? 'Checking the release…' : busy === 'publish' ? 'Publishing the website…' : busy === 'rollback' ? 'Restoring the website…'
        : review ? 'Release review is ready.' : notice ? '' : receipt && receipt.revision === currentRevision ? <>
          <strong>Release {receipt.revision} is live.</strong> {receipt.sourceRevision && `Restored from release ${receipt.sourceRevision}. `}
          Staff account {receipt.actor} · <ReleaseTime value={receipt.createdAt} /> · <a href="/">View live website</a>
        </> : ''}
    </p>
    {notice && <div role="alert" className={styles.error} tabIndex={-1} ref={errorBox}>
      <strong>Release {notice.conflict ? 'review expired' : 'could not proceed'}</strong>
      <p>{notice.message}</p>
      <IssueLink issue={notice} />
      {notice.conflict && <a href="/admin">Reload release information</a>}
    </div>}

    <div id={reviewId}>
      {review && selection && <section className={styles.review} aria-labelledby={`${reviewId}-title`}>
        <h4 id={`${reviewId}-title`} ref={reviewHeading} tabIndex={-1}>{rollbackSource ? `Review restoration of release ${rollbackSource}` : 'Review saved website draft'}</h4>
        <ReviewSummary review={review} />
        {!rollbackSource && !review.matchesLive && <p>Confirm the public wording, image crops and layout in the saved preview at desktop and mobile sizes.</p>}
        {(rollbackSource || !review.matchesLive) && <button className={`${styles.primary} staff-publish-button`} type="button" onClick={() => {
          dialog.current?.showModal()
          cancel.current?.focus()
        }}>{rollbackSource ? 'Restore release…' : 'Publish reviewed site…'}</button>}
        <dialog className={styles.dialog} ref={dialog} aria-labelledby={dialogId}>
          <h4 id={dialogId}>{rollbackSource ? `Restore release ${rollbackSource}?` : 'Publish the reviewed website?'}</h4>
          <p>{rollbackSource ? 'The earlier website content will become public as a new release.' : 'The reviewed draft will become public across the website.'}</p>
          <div className={styles.actions}>
            <button ref={cancel} type="button" onClick={() => dialog.current?.close()}>Cancel</button>
            <button className={styles.primary} type="button" onClick={() => {
              dialog.current?.close()
              submit(selection, review)
            }}>{rollbackSource ? 'Restore website' : 'Publish website'}</button>
          </div>
        </dialog>
      </section>}
    </div>

    {records.length > 0 && <details className={styles.details}>
      <summary>Release history</summary>
      {older.length > 0 && <div className={styles.actions}>
        <label>Earlier release
          <select aria-label="Earlier release" value={source} disabled={!!busy} onChange={event => setSource(event.target.value)}>
            <option value="">Choose a release</option>
            {older.map(record => <option key={record.revision} value={record.revision}>Release {record.revision}</option>)}
          </select>
        </label>
        <button type="button" disabled={!source || !!busy} aria-controls={reviewId} onClick={() => submit({ action: 'rollback', source: Number(source) })}>Review rollback</button>
      </div>}
      <div className={styles.history}>
        <table>
          <thead><tr><th scope="col">Release</th><th scope="col">Action</th><th scope="col">Staff account</th><th scope="col">Date and time</th></tr></thead>
          <tbody>{records.map(record => <tr key={record.revision}>
            <th scope="row">{record.revision} {record.revision === currentRevision && <span className={styles.current}>Live</span>}</th>
            <td>{record.action === 'rollback' ? `Restored release ${record.sourceRevision}` : record.action === 'publish' ? 'Published' : '—'}</td>
            <td>{record.actor ?? '—'}</td>
            <td><ReleaseTime value={record.createdAt} /></td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>}
  </div>
}
