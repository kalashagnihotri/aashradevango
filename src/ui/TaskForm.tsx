import type { ReactNode } from 'react'
import { FlaskConical } from 'lucide-react'
import styles from './task-form.module.css'

export function FormCard({ title, description, test = true, children }: {
  title: string; description?: string; test?: boolean; children: ReactNode
}) {
  return <section className={styles.card} aria-label={title}>
    <header className={styles.header}>
      {test && <span className={styles.badge}><FlaskConical aria-hidden="true" size={14}/> Test mode</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </header>
    {children}
  </section>
}

export function FormProgress({ steps, current }: { steps: readonly string[]; current: number }) {
  return <ol className={styles.progress} aria-label="Form progress">
    {steps.map((label, index) => <li key={label} aria-current={index === current ? 'step' : undefined}
      data-state={index < current ? 'done' : index === current ? 'current' : 'next'}>
      <span aria-hidden="true">{index + 1}</span>{label}
    </li>)}
  </ol>
}

export function FormSummary({ rows }: { rows: readonly { label: string; value: ReactNode }[] }) {
  return <dl className={styles.summary}>{rows.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}
