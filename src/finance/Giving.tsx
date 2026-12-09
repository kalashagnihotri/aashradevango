import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { CheckCircle2, Download } from 'lucide-react'
import { testEnvironment } from '@/operations/storage'
import { FormCard, FormProgress, FormSummary } from '@/ui/TaskForm'
import styles from '@/ui/task-form.module.css'
import { cancelMandate, currentGift, resetGift, simulatePayment } from './actions'
import GiftForm from './GiftForm'
import { policy } from './service'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const stages = ['Amount', 'Simulate', 'Receipt'] as const

type Gift = {
  donor: string; amount: number; state: string; frequency: string; receipt: string | null;
  mandate: string; refunded: number; created_at: Date | string;
}

export async function Giving({ availablePaths, previewOnly = false }: { availablePaths: ReadonlySet<string>; previewOnly?: boolean }) {
  const scope = previewOnly ? undefined : testEnvironment(await headers())
  if (scope === 'hosted') {
    const gift = await currentGift()
    if (gift) return <GiftResult gift={gift} hosted />
  }
  const available = scope === 'hosted' || (scope === 'local' && availablePaths.has('/donate/result') && availablePaths.has('/donation-policy'))
  const settings = available ? await policy(scope) : { oneTime: false, recurring: false }
  if (previewOnly || settings.oneTime) return <FormCard title="Try a donation" description="Choose an amount and use the simulator to try the payment flow.">
    <GiftForm requestKey={randomUUID()} recurring={settings.recurring} showFrequency={scope === 'local'}
      showTerms={availablePaths.has('/donation-policy')} preview={previewOnly}/>
  </FormCard>
  return <FormCard title="Giving availability" test={false}>
    <p>{scope === 'local' ? 'Test giving is currently closed.' : 'Online giving is currently closed.'}
      {availablePaths.has('/support') && <> <a href="/support">Explore other ways to support the mission.</a></>}</p>
  </FormCard>
}

export async function Result({ availablePaths }: { availablePaths: ReadonlySet<string> }) {
  const scope = testEnvironment(await headers())
  const gift = scope ? await currentGift() : null
  if (gift) return <GiftResult gift={gift} hosted={scope === 'hosted'}/>
  return <FormCard title="Giving details unavailable" test={Boolean(scope)}>
    <p>{scope ? 'Your test gift session has expired.' : 'Online giving is currently closed.'}
      {availablePaths.has('/donate') && <> <a href="/donate">Return to the giving page.</a></>}</p>
  </FormCard>
}

function GiftResult({ gift, hosted }: { gift: Gift; hosted: boolean }) {
  const captured = gift.state === 'captured'
  const pending = gift.state === 'pending'
  const title = pending ? 'Review your test gift' : captured ? 'Test gift acknowledgement' : 'Payment declined'
  const details = [
    { label: 'Amount', value: money.format(gift.amount / 100) },
    { label: 'Sample supporter', value: gift.donor },
    { label: 'Frequency', value: gift.frequency === 'monthly' ? 'Monthly' : 'One time' },
    { label: 'Status', value: pending ? 'Ready to simulate' : captured ? 'Simulated payment complete' : 'Simulated decline' },
  ]
  return <FormCard title={title} description={pending ? 'Choose a simulated outcome. This checkout uses fictional funds.' : undefined}>
    <div className={styles.flow}>
      <FormProgress steps={stages} current={pending ? 1 : 2}/>
      <FormSummary rows={details}/>
      {pending && <form className={styles.buttons} action={simulatePayment}>
        <button className={styles.primary} name="outcome" value="captured">Simulate success</button>
        <button className={styles.secondary} name="outcome" value="failed">Simulate decline</button>
      </form>}
      {captured && <section className={styles.receipt} aria-label="Test receipt">
        <CheckCircle2 size={25} aria-hidden="true"/>
        <p>Reference <strong className={styles.reference}>ASF-TEST-{gift.receipt}</strong></p>
        <p>This acknowledgement records a simulation and has no monetary or tax value.</p>
        {gift.refunded > 0 && <p>Simulated refund {money.format(gift.refunded / 100)}</p>}
        {gift.frequency === 'monthly' && <p>Mandate status {gift.mandate}</p>}
        <div className={styles.buttons}><a className={styles.secondary} href="/api/sandbox/receipt"><Download size={17} aria-hidden="true"/> Download acknowledgement</a></div>
      </section>}
      {!hosted && captured && gift.frequency === 'monthly' && gift.mandate === 'active' && <form action={cancelMandate}>
        <input type="hidden" name="key" value={randomUUID()}/>
        <button className={styles.secondary}>Cancel test mandate</button>
      </form>}
      {!pending && <form action={resetGift}><button className={styles.secondary}>Start another test gift</button></form>}
    </div>
  </FormCard>
}
