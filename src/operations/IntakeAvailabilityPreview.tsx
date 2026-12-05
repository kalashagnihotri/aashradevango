'use client'

import { useFormFields } from '@payloadcms/ui'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IntakeWizard } from './IntakeWizard'
import { closedIntakeMessage, dayInIndia, intakeTitle, isKind, isOpen, kinds, label, titles, type Kind } from './model'
import forms from './forms.module.css'
import styles from './intake-availability-preview.module.css'

export default function IntakeAvailabilityPreview() {
  const [selected,setSelected] = useState<Kind>('admission')
  const [session,setSession] = useState<{key:string;start:string;end:string}>()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const input = useFormFields(([fields]) => {
    const mode = fields[selected]?.value
    const total = selected === 'visit' ? fields.visitBlackouts?.rows?.length ?? (Number(fields.visitBlackouts?.value) || 0) : 0
    const dates = Array.from({length:Math.min(60,total || 0)},(_,index) => fields[`visitBlackouts.${index}.date`]?.value)
    return JSON.stringify({mode:typeof mode === 'string' ? mode : 'information_only',dates:dates.filter(date=>typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))})
  })
  const {mode,dates} = JSON.parse(input) as {mode:string;dates:string[]}
  const open = isOpen(selected,mode)

  useEffect(() => {
    if (session) dialog.current?.showModal()
  },[session])

  return <section className={styles.panel} aria-label="Intake form preview">
    <header><h3>Intake form preview</h3><p>Check what visitors see for the selected availability and unavailable visit dates.</p></header>
    <div className={styles.controls}>
      <label>Form<select aria-label="Intake form" value={selected} onChange={event=>{
        const next = event.target.value
        if (isKind(next)) setSelected(next)
      }}>{kinds.map(kind=><option key={kind} value={kind}>{titles[kind]}</option>)}</select></label>
      <span>{label(mode)}</span>
      <button type="button" aria-haspopup="dialog" onClick={()=>setSession({key:crypto.randomUUID(),start:dayInIndia(1),end:dayInIndia(30)})}>Open form preview</button>
    </div>
    {session && createPortal(<dialog className={styles.dialog} ref={dialog} aria-labelledby={title} onClose={()=>setSession(undefined)}>
      <header><div><h2 id={title}>Preview · {intakeTitle(selected,mode)}</h2><p>Try the fictional form without creating an intake request.</p></div>
        <button type="button" onClick={()=>dialog.current?.close()}>Close preview</button></header>
      <section className={forms.form} aria-label={intakeTitle(selected,mode)}>
        <h2>{intakeTitle(selected,mode)}</h2>
        {open ? <IntakeWizard key={session.key} preview kind={selected} mode={mode} initialKey={session.key} minDate={session.start} maxDate={session.end} blackouts={dates}/>
          : <p>{closedIntakeMessage}</p>}
      </section>
    </dialog>,document.body)}
  </section>
}
