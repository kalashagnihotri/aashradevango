import type { PayloadRequest, SanitizedPermissions, Where } from 'payload'
import { choices, isKind, kinds, queues, transitions, type Kind } from './model'
import { isHostedIntakeKind, mayOperate, mayReadHostedIntake } from './storage'

export const studioInboxPath = '/operations/inbox'
const pageSize = 20

export const inboxQueueLabels: Record<Kind, string> = {
  admission: 'Admissions',
  visit: 'Visits',
  volunteer: 'Volunteers',
  partnership: 'Partnerships',
  enquiry: 'General enquiries',
}

export const inboxReferencePattern = '(?:[Aa]|[Aa][Ss]|[Aa][Ss][Ff]-?[0-9A-Fa-f]{0,16}|[0-9A-Fa-f]{1,16})'
const referencePattern = new RegExp(`^${inboxReferencePattern}$`)

export function inboxStatuses(queues: readonly Kind[]) {
  return [...new Set(queues.flatMap(kind => Object.keys(transitions[kind])))].sort()
}

type InboxFilters = {
  reference: string
  queue: Kind | ''
  status: string
  assignee: 'mine' | 'unassigned' | ''
  from: string
  to: string
  sort: 'oldest' | 'newest'
  page: number
}

function calendarDate(value: string) {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : ''
}

export function parseInboxSearch(search: Record<string, unknown> = {}) {
  const field = (key: string) => typeof search[key] === 'string' ? search[key].trim() : ''
  const suppliedReference = field('reference').toUpperCase()
  const reference = referencePattern.test(suppliedReference) ? suppliedReference.replace(/^ASF(?=[\dA-F])/, 'ASF-') : ''
  const queue = field('queue')
  const status = field('status')
  const assignee = field('assignee')
  const from = calendarDate(field('from'))
  const to = calendarDate(field('to'))
  const page = /^\d+$/.test(field('page')) ? Number(field('page')) : 1
  const filters: InboxFilters = {
    reference,
    queue: isKind(queue) ? queue : '',
    status: inboxStatuses(kinds).includes(status) ? status : '',
    assignee: assignee === 'mine' || assignee === 'unassigned' ? assignee : '',
    from,
    to,
    sort: field('sort') === 'oldest' ? 'oldest' : 'newest',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
  const referenceError = suppliedReference && !reference ? 'Enter a reference such as ASF-1234 or a few characters from it.' : ''
  const datesError = (field('from') && !from) || (field('to') && !to)
    ? 'Enter valid received dates.'
    : from && to && from > to ? 'Choose an end date on or after the start date.' : ''
  return { filters, referenceError, datesError }
}

export function inboxUrl(path: string, filters: InboxFilters, updates: Partial<InboxFilters>) {
  const { page, sort, ...current } = { ...filters, ...updates }
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(current)) if (value) query.set(key, value)
  if (sort !== 'newest') query.set('sort', sort)
  if (page > 1) query.set('page', String(page))
  return query.size ? `${path}?${query}` : path
}

function inboxWhere(filters: InboxFilters, viewer: number | string): Where {
  const where: Where = {}
  if (filters.reference) where.reference = { contains: filters.reference }
  if (filters.status) where.status = { equals: filters.status }
  if (filters.assignee === 'mine') where.assignedTo = { equals: viewer }
  if (filters.assignee === 'unassigned') where.assignedTo = { exists: false }
  // Received dates are inclusive calendar dates in India, where the intake team operates.
  const from = filters.from && filters.from !== '0001-01-01' ? filters.from : ''
  if (from || filters.to) where.createdAt = {
    ...(from && { greater_than_equal: new Date(`${from}T00:00:00.000+05:30`).toISOString() }),
    ...(filters.to && { less_than: new Date(Date.parse(`${filters.to}T00:00:00+05:30`) + 86_400_000).toISOString() }),
  }
  return where
}

type InboxRow = {
  id: number | string
  kind: Kind
  reference: string
  status: string
  assignee: number | string | null
  createdAt: string
  updatedAt: string
}

export async function readInbox(req: PayloadRequest, permissions: SanitizedPermissions, search: ReturnType<typeof parseInboxSearch>) {
  const { payload, user } = req
  if (!user || (!mayOperate(user) && !mayReadHostedIntake(user, req.headers))) return null
  const { filters, referenceError, datesError } = search
  const allowed = kinds.filter(kind => permissions.collections?.[queues[kind]]?.read)
  if (!allowed.length || (filters.queue && !allowed.includes(filters.queue))) return null

  const where = inboxWhere(filters, user.id)
  const access = { req, user, overrideAccess: false } as const
  const invalid = !!(referenceError || datesError)
  const counts = await Promise.all(allowed.map(async kind => ({
    kind,
    total: invalid || (filters.status && !Object.hasOwn(transitions[kind], filters.status))
      ? 0
      : (await payload.count({ collection: queues[kind], where, ...access })).totalDocs,
  })))
  const active = counts.filter(({ kind }) => !filters.queue || filters.queue === kind)
  const total = active.reduce((sum, queue) => sum + queue.total, 0)
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(filters.page, pages)
  const start = (page - 1) * pageSize
  const nonempty = active.filter(queue => queue.total > 0)
  const oldest = filters.sort === 'oldest'

  const groups = await Promise.all(nonempty.map(async ({ kind, total }) => {
    const result = await payload.find({
      collection: queues[kind], where, ...access, depth: 0, pagination: false,
      select: { reference: true, status: true, assignedTo: true, createdAt: true, updatedAt: true },
      sort: [oldest ? 'createdAt' : '-createdAt', 'reference'],
      // A queue cannot contribute a row after its own first `start + pageSize`
      // to this page. For a single nonempty queue use the database's offset.
      ...(nonempty.length === 1 ? { page, limit: pageSize } : { limit: Math.min(start + pageSize, total) }),
    })
    return result.docs.map((doc): InboxRow => {
      const { id, reference, status, assignedTo, createdAt, updatedAt } = doc
      if (typeof reference !== 'string' || typeof status !== 'string' || typeof createdAt !== 'string' || typeof updatedAt !== 'string') {
        throw new Error('An intake case is missing its reference, status or timestamps.')
      }
      const assignee = typeof assignedTo === 'number' || typeof assignedTo === 'string' ? assignedTo : null
      return { id, kind, reference, status, assignee, createdAt, updatedAt }
    })
  }))
  const rows = nonempty.length === 1 ? groups[0] : groups.flat().sort((left, right) => {
    const chronological = left.createdAt.localeCompare(right.createdAt)
    return (oldest ? chronological : -chronological) || left.reference.localeCompare(right.reference) || left.kind.localeCompare(right.kind)
  }).slice(start, start + pageSize)

  return { rows, total, counts, start, page, pages, viewer: user.id }
}

export async function readHostedSubmission(req: PayloadRequest, search: Record<string, unknown> = {}) {
  const { user, payload } = req
  const { submission, queue } = search
  if (!user || !mayReadHostedIntake(user, req.headers) || typeof queue !== 'string' || !isKind(queue) || !isHostedIntakeKind(queue)
      || typeof submission !== 'string' || !/^[1-9]\d{0,14}$/.test(submission)) return null
  const record = await payload.findByID({ collection: queues[queue], id: submission, depth: 0, overrideAccess: false, disableErrors: true, req, user })
  if (!record) return null
  const fields = [{ key: 'profile', label: 'Sample profile' }, ...choices[queue],
    ...(queue === 'visit' ? [{ key: 'preferredDate', label: 'Preferred date in India' }] : [])]
  return {
    kind: queue, reference: String(record.reference), received: record.createdAt, status: String(record.status),
    fields: fields.map(({ key, label }) => ({ label, value: typeof record[key] === 'string' ? record[key] : '—' })),
  }
}
