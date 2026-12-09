'use client'

import { useActionState, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { FormProgress } from '@/ui/TaskForm'
import styles from '@/ui/task-form.module.css'
import { createGift } from './actions'

const presets = [250, 500, 1000, 2500] as const
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export default function GiftForm({ requestKey, recurring, showFrequency, showTerms, preview = false }: {
  requestKey: string; recurring: boolean; showFrequency: boolean; showTerms: boolean; preview?: boolean
}) {
  const [message, action, pending] = useActionState(createGift, '')
  const [frequency, setFrequency] = useState('once')
  const [amount, setAmount] = useState('500')

  return <form className={styles.flow} action={preview ? undefined : action}
    onSubmit={preview ? event => event.preventDefault() : undefined} aria-busy={pending}>
    <FormProgress steps={['Amount', 'Simulate', 'Receipt']} current={0}/>
    <input type="hidden" name="key" value={requestKey}/>
    <div className={styles.amounts} role="group" aria-label="Suggested test amounts">
      {presets.map(value => <button key={value} type="button" aria-pressed={amount === String(value)}
        onClick={() => setAmount(String(value))}>{money.format(value)}</button>)}
    </div>
    <div className={styles.fields}>
      <label className={styles.field}>Amount in rupees
        <input type="number" inputMode="numeric" name="amount" min="100" max="100000" step="1"
          value={amount} onChange={event => setAmount(event.target.value)} required/>
      </label>
      <label className={styles.field}>Demo supporter
        <select name="donor"><option>Demo supporter A</option><option>Demo supporter B</option></select>
      </label>
      {showFrequency ? <label className={styles.field}>Frequency
        <select name="frequency" value={frequency} onChange={event => setFrequency(event.target.value)}>
          <option value="once">One time</option>{recurring && <option value="monthly">Monthly</option>}
        </select>
      </label> : <input type="hidden" name="frequency" value="once"/>}
    </div>
    <label className={styles.check}><input type="checkbox" required name="domestic"/> This fictional gift is from a domestic Indian source.</label>
    {frequency === 'monthly' && <label className={styles.check}><input name="mandateConsent" type="checkbox" required/> I agree to a simulated monthly gift.</label>}
    <label className={styles.check}><input type="checkbox" required name="consent"/>
      <span>{showTerms ? <>I understand the <a href="/donation-policy">test giving terms</a> and authorise this simulated order.</>
        : 'I understand this is a test and authorise this simulated order.'}</span>
    </label>
    {message && <p className={styles.error} role="alert">{message}</p>}
    <div className={styles.buttons}>
      <button type="submit" className={styles.primary} disabled={pending || preview}>
        {pending ? 'Preparing…' : 'Review test gift'} <ArrowRight aria-hidden="true" size={17}/>
      </button>
    </div>
    {preview && <p className={styles.help}>Checkout is paused in this preview.</p>}
  </form>
}
