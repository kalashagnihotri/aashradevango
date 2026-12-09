'use client'

import { CheckCircle2, ArrowRight } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { FormProgress, FormSummary } from '@/ui/TaskForm'
import styles from '@/ui/task-form.module.css'
import { checkSubmission, choices, FORM_VERSION, IntakeError, NOTICE, noticeText, profiles, profilesHelp, type Kind } from './model'

type Props = { kind: Kind; mode: string; initialKey: string; minDate: string; maxDate: string; blackouts: string[]; preview?: boolean }
type Step = 'details' | 'review' | 'done'
type Receipt = { reference: string; duplicate: boolean }

export function IntakeWizard({ kind, mode, initialKey, minDate, maxDate, blackouts, preview }: Props) {
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState<Step>('details')
  const [values, setValues] = useState<Record<string, string>>({})
  const [authority, setAuthority] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ message: string; field?: string }>()
  const [receipt, setReceipt] = useState<Receipt>()
  const prefix = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const alert = useRef<HTMLDivElement>(null)
  const hasMoved = useRef(false)
  const submitting = useRef(false)
  const attempted = useRef(false)
  const submissionKey = useRef(initialKey)
  const behalf = kind === 'admission' && Boolean(values.relationship) && values.relationship !== 'Myself'
  const id = (field: string) => prefix + '-' + field

  useEffect(() => setReady(true), [])
  useEffect(() => { if (hasMoved.current) heading.current?.focus() }, [step])
  useEffect(() => { if (error) alert.current?.focus() }, [error])

  function goTo(next: Step) {
    hasMoved.current = true
    setError(undefined)
    setStep(next)
  }

  function change(field: string, value: string) {
    setValues(current => ({ ...current, [field]: value }))
    setError(undefined)
    setConsent(false)
    if (field === 'relationship') setAuthority(false)
    if (attempted.current) {
      submissionKey.current = crypto.randomUUID()
      attempted.current = false
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preview) event.stopPropagation()
    if (submitting.current) return
    setError(undefined)
    const data = {
      ...values, mode, formVersion: FORM_VERSION, noticeVersion: NOTICE,
      idempotencyKey: submissionKey.current, consent,
      ...(kind === 'admission' && { authority: behalf && authority }),
    }
    try {
      checkSubmission(kind, step === 'details' ? { ...data, consent: true } : data, mode, blackouts)
    } catch (issue) {
      setError({
        message: issue instanceof IntakeError ? issue.message : 'Review the sample details.',
        field: issue instanceof IntakeError ? issue.field : undefined,
      })
      return
    }
    if (step === 'details') { goTo('review'); return }
    if (preview) { goTo('done'); return }

    setBusy(true)
    submitting.current = true
    attempted.current = true
    try {
      const response = await fetch('/api/intake/' + kind, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      })
      const reply = await response.json()
      if (!response.ok || !reply.ok || typeof reply.reference !== 'string') {
        setError({ message: reply.message || 'The test inbox is temporarily unavailable.', field: reply.field })
        return
      }
      setReceipt({ reference: reply.reference, duplicate: reply.duplicate })
      goTo('done')
    } catch {
      setError({ message: 'The connection was interrupted. Send the example again to check its receipt.' })
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  if (!ready) return null
  const progress = <FormProgress steps={['Details', 'Review', 'Complete']} current={step === 'details' ? 0 : step === 'review' ? 1 : 2}/>
  if (step === 'done') return <>
    {progress}
    <div className={styles.receipt} role="status">
      <CheckCircle2 size={26} aria-hidden="true"/>
      <h3 ref={heading} tabIndex={-1}>{preview ? 'Preview complete' : receipt?.duplicate ? 'Example already received' : 'Example received'}</h3>
      {preview ? <p>Your sample details passed validation.</p> : <>
        <p>Reference <strong className={styles.reference}>{receipt?.reference}</strong></p>
        <p>Find this sample by its reference in the admin inbox.</p>
      </>}
      {preview && <button type="button" className={styles.secondary} onClick={() => goTo('details')}>Review form again</button>}
    </div>
  </>

  const admissionOrVisit = kind === 'admission' || kind === 'visit'
  const fields = [{ key: 'profile', label: 'Fictional profile', options: profiles }, ...choices[kind]]
  const rows = fields.map(field => ({ label: field.label, value: values[field.key] }))
  if (kind === 'visit') rows.push({ label: 'Preferred date in India', value: values.preferredDate })
  if (behalf) rows.push({ label: 'Permission to act on behalf', value: 'Acknowledged' })

  return <form noValidate onSubmit={submit} className={styles.flow} aria-busy={busy}>
    {progress}
    <h3 ref={heading} tabIndex={-1}>{step === 'details' ? 'Choose example details' : 'Review your example'}</h3>
    {error && <div role="alert" ref={alert} tabIndex={-1} className={styles.error}>
      {error.message}{error.field && (step === 'details' || error.field === 'consent') && <> <a href={'#' + id(error.field)}>Go to field</a></>}
    </div>}
    {step === 'details' ? <>
      <div className={styles.fields}>
        {fields.map(({ key, label, options }) => <label className={`${styles.field} ${key === 'profile' ? styles.full : ''}`}
          key={key} htmlFor={id(key)}>{label}
          <select id={id(key)} required aria-invalid={error?.field === key || undefined}
            value={values[key] ?? ''} onChange={event => change(key, event.target.value)}>
            <option value="">Choose an option</option>
            {options.map(value => <option key={value}>{value}</option>)}
          </select>
          {key === 'profile' && <small className={styles.help}>{profilesHelp}</small>}
        </label>)}
        {kind === 'visit' && <label className={`${styles.field} ${styles.full}`} htmlFor={id('preferredDate')}>Preferred date in India
          <input id={id('preferredDate')} type="date" required min={minDate} max={maxDate} value={values.preferredDate ?? ''}
            aria-invalid={error?.field === 'preferredDate' || undefined} onChange={event => change('preferredDate', event.target.value)}/>
          <small className={styles.help}>Choose a date in the next 30 days. A request is reviewed before a visit is confirmed.
            {blackouts.length > 0 && ' Unavailable dates: ' + blackouts.join(', ')}</small>
        </label>}
      </div>
      {behalf && <label className={styles.check}><input type="checkbox" id={id('authority')} checked={authority}
        onChange={event => { setAuthority(event.target.checked); setError(undefined) }}/> I have permission to make this example request for the person selected.</label>}
      <div className={styles.buttons}><button type="submit" className={styles.primary}>Review example <ArrowRight aria-hidden="true" size={17}/></button></div>
    </> : <>
      <FormSummary rows={rows}/>
      <label className={styles.check}><input id={id('consent')} type="checkbox" required checked={consent}
        onChange={event => { setConsent(event.target.checked); setError(undefined) }}/> {noticeText}</label>
      {!admissionOrVisit && <small className={styles.help}>Sample notice {NOTICE}</small>}
      <div className={styles.buttons}>
        <button type="submit" className={styles.primary} disabled={busy}>{busy ? 'Sending…' : preview ? 'Finish preview' : 'Send example request'}</button>
        <button type="button" className={styles.secondary} disabled={busy} onClick={() => goTo('details')}>Edit details</button>
      </div>
    </>}
  </form>
}
