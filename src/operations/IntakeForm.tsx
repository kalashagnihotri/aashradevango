import { randomUUID } from 'node:crypto'
import { database } from './http'
import { choices, dayInIndia, FORM_VERSION, isOpen, NOTICE, noticeText, profiles, profilesHelp, titles, type Kind } from './model'
import { localDemo, policy } from './storage'
import { IntakeWizard } from './IntakeWizard'
import styles from './forms.module.css'

export default async function IntakeForm({ kind }: { kind: Kind }) {
  const closed = (message: string) => <section className={styles.form}><h2>{titles[kind]}</h2><p>{message}</p></section>
  if (!localDemo()) return closed('This form is currently information only.')
  let settings
  try { settings = await policy(await database(), kind) } catch { return closed('The local example queue is temporarily unavailable. Please try again later.') }
  if (!isOpen(kind, settings.mode)) return closed('This example form is currently closed.')
  const id = randomUUID(), today = dayInIndia(1), last = dayInIndia(30)
  const title = settings.mode === 'interest_open' ? 'Admission interest' : titles[kind]
  return <section className={styles.form} aria-labelledby={'example-' + kind}>
    <h2 id={'example-' + kind}>{title}</h2>
    <p className={styles.intro}>Try this form using fictional details. The example stays in the local demonstration.</p>
    <IntakeWizard kind={kind} mode={settings.mode} initialKey={id} minDate={today} maxDate={last} blackouts={settings.blackouts} />
    <noscript><form action={'/api/intake/' + kind} method="post" className={styles.fields}>
      <p>Review the choices below before sending the example.</p>
      {Object.entries({ formVersion: FORM_VERSION, noticeVersion: NOTICE, mode: settings.mode, idempotencyKey: id }).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
      <label>Fictional profile<select name="profile" required defaultValue=""><option value="">Choose a profile</option>{profiles.map((profile) => <option key={profile}>{profile}</option>)}</select></label><small>{profilesHelp}</small>
      {choices[kind].map((choice) => <label key={choice.key}>{choice.label}<select required name={choice.key} defaultValue=""><option value="">Choose an option</option>{choice.options.map((value) => <option key={value}>{value}</option>)}</select></label>)}
      {kind === 'visit' && <label>Preferred date in India<input type="date" name="preferredDate" min={today} max={last} required />{settings.blackouts.length > 0 && <small>Unavailable dates: {settings.blackouts.join(', ')}</small>}</label>}
      {kind === 'admission' && <label className={styles.check}><input type="checkbox" name="authority" />If this example is for someone else, I confirm I have their permission.</label>}
      <label className={styles.check}><input type="checkbox" name="consent" required />{noticeText}</label>
      <button type="submit" className={styles.primary}>Send example request</button>
    </form></noscript>
  </section>
}
