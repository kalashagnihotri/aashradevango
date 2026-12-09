import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import { FormCard } from '@/ui/TaskForm'
import styles from '@/ui/task-form.module.css'
import { database } from './http'
import { IntakeWizard } from './IntakeWizard'
import { choices, closedIntakeMessage, dayInIndia, FORM_VERSION, intakeTitle, isOpen, NOTICE, noticeText, profiles, profilesHelp, titles, type Kind } from './model'
import { hostedIntakeMode, policy, testEnvironment } from './storage'

const closedIntake = {
  admission: { message: 'Online admission requests are currently closed.', href: '/admissions', label: 'Read the admissions guide' },
  visit: { message: 'Online visit requests are currently closed.', href: '/visit', label: 'Read the visit information' },
  volunteer: { message: 'Online volunteer applications are currently closed.', href: '/get-involved', label: 'Explore ways to get involved' },
  partnership: { message: 'Online partnership enquiries are currently closed.', href: '/get-involved', label: 'Explore ways to get involved' },
  enquiry: { message: 'The online enquiry form is currently closed.', href: '/faq', label: 'Read the frequently asked questions' },
} satisfies Record<Kind, { message: string; href: string; label: string }>

export default async function IntakeForm({ kind, availablePaths, previewOnly = false }: {
  kind: Kind; availablePaths: ReadonlySet<string>; previewOnly?: boolean
}) {
  const title = kind === 'visit' ? 'Request an appointment' : titles[kind]
  const closed = (message: ReactNode) => <FormCard title={title} test={false}><p>{message}</p></FormCard>
  const scope = previewOnly ? undefined : testEnvironment(await headers())
  if (!scope && !previewOnly) {
    const { message, href, label } = closedIntake[kind]
    return closed(availablePaths.has(href) ? <>{message} <a href={href}>{label}</a>.</> : message)
  }

  let settings
  try {
    settings = previewOnly || scope === 'hosted'
      ? { mode: hostedIntakeMode(kind), blackouts: [] as string[] }
      : await policy(await database(), kind)
  } catch {
    return closed('The test inbox is temporarily unavailable. Please try again later.')
  }
  if (!isOpen(kind, settings.mode)) return closed(closedIntakeMessage)

  const id = randomUUID()
  const today = dayInIndia(1)
  const last = dayInIndia(30)
  const description = previewOnly ? 'Try the steps with a sample profile in this preview.' : 'Choose a fictional profile to send a sample request to the admin inbox.'
  return <FormCard title={settings.mode === 'interest_open' ? intakeTitle(kind, settings.mode) : title} description={description}>
    <IntakeWizard kind={kind} mode={settings.mode} initialKey={id} minDate={today} maxDate={last} blackouts={settings.blackouts} preview={previewOnly}/>
    {!previewOnly && <noscript><form action={'/api/intake/' + kind} method="post" className={styles.flow}>
      {Object.entries({ formVersion: FORM_VERSION, noticeVersion: NOTICE, mode: settings.mode, idempotencyKey: id }).map(([key, value]) =>
        <input key={key} type="hidden" name={key} value={value} />)}
      <label className={styles.field}>Fictional profile
        <select name="profile" required defaultValue=""><option value="">Choose a profile</option>{profiles.map(profile => <option key={profile}>{profile}</option>)}</select>
        <small className={styles.help}>{profilesHelp}</small>
      </label>
      {choices[kind].map(choice => <label key={choice.key} className={styles.field}>{choice.label}
        <select name={choice.key} required defaultValue=""><option value="">Choose an option</option>{choice.options.map(value => <option key={value}>{value}</option>)}</select>
      </label>)}
      {kind === 'visit' && <label className={styles.field}>Preferred date in India
        <input type="date" name="preferredDate" min={today} max={last} required/>
        {settings.blackouts.length > 0 && <small className={styles.help}>Unavailable dates {settings.blackouts.join(', ')}</small>}
      </label>}
      {kind === 'admission' && <label className={styles.check}><input type="checkbox" name="authority"/> I have permission to make this example request for someone else.</label>}
      <label className={styles.check}><input type="checkbox" name="consent" required/> {noticeText}</label>
      <div className={styles.buttons}><button type="submit" className={styles.primary}>Send example request</button></div>
    </form></noscript>}
  </FormCard>
}
