'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { checkSubmission, choices, FORM_VERSION, IntakeError, NOTICE, noticeText, profiles, profilesHelp, titles, type Kind } from './model'
import styles from './forms.module.css'

type Props = { kind: Kind; mode: string; initialKey: string; minDate: string; maxDate: string; blackouts: string[]; preview?: boolean }
export function IntakeWizard({ kind, mode, initialKey, minDate, maxDate, blackouts, preview }: Props) {
  const [enabled, setEnabled] = useState(false)
  const [step, setStep] = useState<'details' | 'review' | 'done'>('details')
  const [values, setValues] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false), [authority, setAuthority] = useState(false)
  const [busy, setBusy] = useState(false), [error, setError] = useState<{ message: string; field?: string }>()
  const [result, setResult] = useState<{reference: string; duplicate: boolean}>()
  const heading = useRef<HTMLHeadingElement>(null), alert = useRef<HTMLDivElement>(null)
  const changedStep = useRef(false), submitting = useRef(false), key = useRef(initialKey)
  useEffect(() => setEnabled(true), [])
  useEffect(() => { if (changedStep.current) heading.current?.focus() }, [step])
  useEffect(() => { if (error) alert.current?.focus() }, [error])
  const behalf = kind === 'admission' && Boolean(values.relationship) && values.relationship !== 'Myself'
  const body = () => ({
    ...values, mode, formVersion: FORM_VERSION, noticeVersion: NOTICE, idempotencyKey: key.current, consent,
    ...(kind === 'admission' && { authority: behalf && authority }),
  })
  function change(field: string, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setError(undefined)
    setConsent(false)
    if (field === 'relationship') setAuthority(false)
    // An edited retry is a distinct request. An identical retry keeps its key.
    if (attempted.current) { key.current = crypto.randomUUID(); attempted.current = false }
  }
  const attempted = useRef(false)
  const updateStep = (next: typeof step) => { changedStep.current = true; setStep(next) }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (preview) e.stopPropagation()
    if (submitting.current) return
    setError(undefined)
    const data = body()
    try {
      checkSubmission(kind, step === 'details' ? { ...data, consent: true } : data, mode, blackouts)
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : 'Review the example options.', field: err instanceof IntakeError ? err.field : undefined })
      return
    }
    if (step === 'details') { updateStep('review'); return }
    if (preview) { updateStep('done'); return }
    setBusy(true); submitting.current = true; attempted.current = true
    try {
      const response = await fetch('/api/intake/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const reply = await response.json()
      if (!response.ok || !reply.ok || typeof reply.reference !== 'string') {
        setError({ message: reply.message || 'The local queue is unavailable. Try sending the example again.', field: reply.field })
        return
      }
      setResult({ reference: reply.reference, duplicate: reply.duplicate }); updateStep('done')
    } catch { setError({ message: 'The connection was interrupted. Send the example again to check its receipt.' }) }
    finally { submitting.current = false; setBusy(false) }
  }
  if (!enabled) return null
  const id = (field: string) => kind + '-' + field
  const control = (field: string, title: string, options: string[]) => <label key={field} htmlFor={id(field)}>{title}
    <select id={id(field)} name={field} required value={values[field] || ''} onChange={(e) => change(field, e.target.value)}>
      <option value="">Choose an option</option>{options.map((value) => <option key={value}>{value}</option>)}
    </select>
  </label>
  const details = [{ key: 'profile', label: 'Fictional profile' }, ...choices[kind], ...(kind === 'visit' ? [{ key: 'preferredDate', label: 'Preferred date in India' }] : [])]
  if (step === 'done' && preview) return <div role="status" className={styles.receipt}>
    <h3 ref={heading} tabIndex={-1}>Preview complete</h3>
    <p>Your test answers passed validation. This preview leaves the intake queue unchanged.</p>
    <button type="button" className={styles.secondary} onClick={() => updateStep('details')}>Review form again</button>
  </div>
  if (step === 'done' && result) return <div role="status" className={styles.receipt}>
    <h3 ref={heading} tabIndex={-1}>{result.duplicate ? 'Example already received' : 'Example received'}</h3>
    <p>Your reference is <strong>{result.reference}</strong>.</p>
    <p>{kind === 'visit' ? 'A staff member reviews the preferred time before confirming a sample visit.' : 'The example is ready for human review in the local staff queue.'}</p>
  </div>
  return <form noValidate onSubmit={submit} className={styles.fields} aria-busy={busy}>
    <div className={styles.step}>Step {step === 'details' ? '1' : '2'} of 2</div>
    <h3 ref={heading} tabIndex={-1}>{step === 'details' ? 'Choose example details' : 'Review your example'}</h3>
    {error && <div role="alert" ref={alert} tabIndex={-1} className={styles.error}>{error.message}{error.field && (step === 'details' || error.field === 'consent') && <> <a href={'#' + id(error.field)}>Go to field</a></>}</div>}
    {step === 'details' ? <>
      {control('profile', 'Fictional profile', profiles)}<small>{profilesHelp}</small>
      {choices[kind].map(({ key, label, options }) => control(key, label, options))}
      {behalf && <label className={styles.check}><input type="checkbox" id={id('authority')} checked={authority} onChange={(e) => setAuthority(e.target.checked)} />In this example, I have permission to make a request for this person.</label>}
      {kind === 'visit' && <label htmlFor={id('preferredDate')}>Preferred date in India
        <input type="date" id={id('preferredDate')} required min={minDate} max={maxDate} value={values.preferredDate || ''} onChange={(e) => change('preferredDate', e.target.value)} />
        <small>Choose a date from {minDate} to {maxDate}. Staff confirm requests individually.{blackouts.length > 0 && ' Unavailable dates: ' + blackouts.join(', ')}</small>
      </label>}
      <button type="submit" className={styles.primary}>Review example</button>
    </> : <>
      <dl className={styles.summary}>{details.map(({ key, label }) => <div key={key}><dt>{label}</dt><dd>{values[key]}</dd></div>)}
        {behalf && <div><dt>Permission to act on behalf</dt><dd>Acknowledged</dd></div>}
      </dl>
      <label className={styles.check}><input id={id('consent')} type="checkbox" required checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(undefined) }} />{noticeText}</label>
      <small>{titles[kind]} · Sample notice {NOTICE}</small>
      <div className={styles.actions}><button type="button" className={styles.secondary} disabled={busy} onClick={() => { setError(undefined); updateStep('details') }}>Edit details</button>
        <button type="submit" className={styles.primary} disabled={busy}>{busy ? 'Sending…' : preview ? 'Finish preview' : 'Send example request'}</button></div>
    </>}
  </form>
}
