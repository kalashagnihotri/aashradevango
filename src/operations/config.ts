import { randomUUID } from 'node:crypto'
import type { Access, CollectionConfig, Field, GlobalConfig } from 'payload'
import { choices, kinds, label, modes, queues, titles, transitions, type Kind } from './model'
import { isHostedIntakeKind, localDemo, lockPolicy, mayConfigure, mayOperate, mayReadHostedIntake, mayReport } from './storage'

const deny: Access = () => false
const operations: Access = ({ req }) => mayOperate(req.user)
const restricted = { read: operations, create: deny, update: deny, delete: deny }
const group = 'Intake and operations'
const column = (name: string, more: Partial<Extract<Field, { type: 'text'; hasMany?: false }>> = {}): Field =>
  ({ name, type: 'text', ...more })
const enumField = (name: string, options: string[], required = false): Field => ({
  name, type: 'select', options: options.map((value) => ({ label: label(value), value })), required,
})
const panels = '@/operations/StaffPanels#'
const panel = (component: string): Field => ({ name: 'workflowActions', type: 'ui', admin: { components: { Field: panels + component } } })

function caseCollection(kind: Kind): CollectionConfig {
  const title = titles[kind]
  return {
    slug: queues[kind], labels: { singular: title, plural: title === 'General enquiry' ? 'General enquiries' : title === 'Partnership enquiry' ? 'Partnership enquiries' : title + 's' },
    admin: { group, useAsTitle: 'reference', defaultColumns: ['reference', 'status', 'assignedTo', 'createdAt'],
      listSearchableFields: ['reference'], pagination: { defaultLimit: 25, limits: [10, 25, 50, 100] },
      description: 'Fictional requests only. Open a reference to review its history and take action.' },
    access: { ...restricted, read: ({ req }) => {
      if (mayOperate(req.user)) return true
      if (isHostedIntakeKind(kind) && mayReadHostedIntake(req.user, req.headers)) return { hostedExample: { equals: true } }
      return false
    } },
    fields: [
      column('reference', { required: true, unique: true }), enumField('status', Object.keys(transitions[kind]), true),
      { name: 'assignedTo', type: 'relationship', relationTo: 'users', index: true },
      { name: 'revision', type: 'number', required: true },
      column('profile', { required: true, label: 'Fictional profile' }), enumField('modeAtSubmit', modes[kind], true),
      ...choices[kind].map((choice) => column(choice.key, { label: choice.label, required: true })),
      ...(kind === 'visit' ? [column('preferredDate'), column('confirmedDate'), column('confirmedWindow')] : []),
      ...(kind === 'admission' ? [{ name: 'authority', type: 'checkbox' } as const] : []),
      column('formVersion', { required: true }), column('noticeVersion', { required: true }),
      { name: 'consentedAt', type: 'date', required: true },
      column('idempotencyHash', { required: true, unique: true, hidden: true }), column('requestHash', { required: true, hidden: true }),
      ...(isHostedIntakeKind(kind) ? [{ name: 'hostedExample', type: 'checkbox', defaultValue: false, hidden: true } as const] : []),
      panel('CasePanel'),
    ],
  }
}

const history: CollectionConfig = {
  slug: 'case-history', labels: { singular: 'Case event', plural: 'Case history' }, access: restricted,
  admin: { group, useAsTitle: 'reference', defaultColumns: ['reference', 'event', 'actor', 'createdAt'] },
  fields: [column('reference', { index: true, required: true }), column('event', { required: true }),
    column('actor', { required: true }), column('fromStatus'), column('toStatus'), column('detail'),
    column('eventKey', { required: true, unique: true })],
}
const outbox: CollectionConfig = {
  slug: 'workflow-outbox', labels: { singular: 'Notification', plural: 'Notification outbox' }, access: restricted,
  admin: { group, useAsTitle: 'reference', description: 'Simulated messages stay inside the local demo.',
    defaultColumns: ['reference', 'template', 'status', 'attempts'] },
  fields: [column('reference', { index: true }), column('template'), column('dedupKey', { required: true, unique: true }),
    column('confirmedDate'), column('confirmedWindow'), enumField('status', ['queued', 'retry', 'delivered', 'dead_letter'], true), { name: 'attempts', type: 'number', required: true }, panel('OutboxPanel')],
}
const limits: CollectionConfig = {
  slug: 'workflow-rate-buckets', admin: { hidden: true }, access: { read: deny, create: deny, update: deny, delete: deny },
  timestamps: false, fields: [column('bucket', { unique: true, required: true }), column('minute', { required: true }), { name: 'used', type: 'number', required: true }],
}

export const workflowCollections: CollectionConfig[] = [...kinds.map(caseCollection), history, outbox, limits]
export const workflowGlobals: GlobalConfig[] = [
  {
    slug: 'workflow-policy', label: 'Intake availability', admin: { group, description: 'Each setting applies only to the local fictional form. Changes are recorded in case history.' },
    access: { read: ({ req }) => mayConfigure(req.user), update: ({ req }) => mayConfigure(req.user) },
    fields: [{name:'intakeAvailabilityPreview',type:'ui',admin:{components:{Field:'/operations/IntakeAvailabilityPreview'}}},...kinds.map((kind): Field => ({
      name: kind, label: titles[kind], type: 'select', required: true,
      options: modes[kind].map((value) => ({ label: label(value), value })), defaultValue: () => localDemo() ? modes[kind][0] : 'information_only',
    })), { name: 'visitBlackouts', label: 'Unavailable visit dates (India)', type: 'array', maxRows: 60,
      fields: [column('date', { required: true, admin: { placeholder: 'YYYY-MM-DD' }, validate: (value: unknown) =>
        typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value || 'Enter a valid calendar date (YYYY-MM-DD).' })] }],
    hooks: {
      beforeChange: [async ({ req }) => { await lockPolicy(req.payload, req) }],
      afterChange: [async ({ doc, previousDoc, req }) => {
        for (const key of [...kinds, 'visitBlackouts']) {
          if (JSON.stringify(doc[key]) !== JSON.stringify(previousDoc?.[key])) await req.payload.create({
            collection: 'case-history', req, overrideAccess: true, data: {
              reference: 'POLICY', event: 'Gate updated', actor: req.user ? 'Staff ' + req.user.id : 'Local setup',
              detail: key === 'visitBlackouts' ? 'Visit blackout calendar updated' : key + ' / ' + doc[key], eventKey: randomUUID(),
            },
          })
        }
      }],
    },
  },
  {
    slug: 'workflow-reports', label: 'Intake reports', admin: { group },
    access: { read: ({ req }) => mayReport(req.user), update: () => false },
    fields: [panel('ReportsPanel')],
  },
]
