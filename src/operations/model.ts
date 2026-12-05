export const kinds = ['admission', 'visit', 'volunteer', 'partnership', 'enquiry'] as const
export type Kind = (typeof kinds)[number]

export const queues = {
  admission: 'admission-requests',
  visit: 'visit-requests',
  volunteer: 'volunteer-requests',
  partnership: 'partnership-requests',
  enquiry: 'general-enquiries',
} as const

export const titles: Record<Kind, string> = {
  admission: 'Admission request', visit: 'Visit request', volunteer: 'Volunteer application',
  partnership: 'Partnership enquiry', enquiry: 'General enquiry',
}

export const modes = {
  admission: ['application_open', 'interest_open', 'information_only', 'paused'],
  visit: ['request_open', 'information_only', 'paused'],
  volunteer: ['application_open', 'information_only', 'paused'],
  partnership: ['enquiry_open', 'information_only', 'paused'],
  enquiry: ['enquiry_open', 'information_only', 'paused'],
}
export const isKind = (value: string): value is Kind => kinds.some((kind) => kind === value)
export const isOpen = (kind: Kind, mode: unknown) => typeof mode === 'string' && modes[kind].includes(mode) && mode.endsWith('_open')
export const intakeTitle = (kind: Kind, mode: string) => mode === 'interest_open' ? 'Admission interest' : titles[kind]
export const closedIntakeMessage = 'This example form is currently closed.'
export const FORM_VERSION = 'demo-intake-1'
export const NOTICE = 'sample-privacy-1'
export const noticeText = 'I agree to save this fictional example in the local staff queue for review.'
export const profiles = ['Example Cedar', 'Example Maple', 'Example Willow']
export const profilesHelp = 'These invented profiles have a simulated reply channel. Choose one to try the form.'

type Choice = { key: string; label: string; options: string[] }
export const choices: Record<Kind, Choice[]> = {
  admission: [
    { key: 'relationship', label: 'Who is the example request for?', options: ['Myself', 'A family member', 'Someone I represent'] },
    { key: 'topic', label: 'What would you like to discuss?', options: ['The application process', 'Care and support', 'Making an initial enquiry'] },
  ],
  visit: [
    { key: 'window', label: 'Preferred time in India', options: ['Morning (10 am–12 pm)', 'Afternoon (2 pm–4 pm)'] },
    { key: 'visitors', label: 'Number of visitors', options: ['1', '2', '3', '4'] },
  ],
  volunteer: [
    { key: 'area', label: 'Area of interest', options: ['Activities and reading', 'Community outreach', 'Administrative support'] },
    { key: 'availability', label: 'Example availability', options: ['Weekdays', 'Weekends', 'Occasional'] },
  ],
  partnership: [
    { key: 'category', label: 'Type of partnership', options: ['In-kind support', 'Community collaboration', 'Organisational enquiry'] },
    { key: 'message', label: 'Example message', options: ['I would like to discuss a possible partnership.', 'Please explain how to express interest.'] },
  ],
  enquiry: [
    { key: 'category', label: 'Enquiry topic', options: ['Admission', 'Visit', 'Volunteering', 'Support', 'Feedback', 'Other'] },
    { key: 'message', label: 'Example message', options: ['I would like more information about this topic.', 'I would like to share feedback on this example.'] },
  ],
}
export const notes = ['Initial review complete', 'Follow-up requested', 'Example contact recorded', 'Reviewed by coordinator']
export const reasons = ['Reviewed with sample applicant', 'Sample applicant requested closure', 'Scheduling change agreed', 'Follow-up required', 'Administrative review complete']

export const transitions: Record<Kind, Record<string, string[]>> = {
  admission: {
    new: ['assigned', 'withdrawn'], assigned: ['contacted', 'withdrawn'], contacted: ['under_review', 'closed', 'withdrawn'],
    under_review: ['needs_followup', 'waitlisted', 'accepted', 'declined', 'withdrawn'],
    needs_followup: ['under_review', 'withdrawn'], waitlisted: ['under_review', 'withdrawn'],
    accepted: ['closed'], declined: ['closed'], withdrawn: ['closed'], closed: ['archived', 'assigned'], archived: [],
  },
  visit: {
    new: ['assigned', 'cancelled'], assigned: ['proposed', 'confirmed', 'cancelled'], proposed: ['confirmed', 'cancelled'],
    confirmed: ['proposed', 'completed', 'cancelled', 'no_show'], completed: ['archived'], cancelled: ['archived', 'assigned'],
    no_show: ['archived'], archived: [],
  },
  volunteer: {
    new: ['assigned', 'withdrawn'], assigned: ['contacted', 'withdrawn'], contacted: ['screening', 'withdrawn'],
    screening: ['approved', 'declined', 'withdrawn'], approved: ['closed'], declined: ['closed'], withdrawn: ['closed'],
    closed: ['archived', 'assigned'], archived: [],
  },
  partnership: enquiryTransitions(), enquiry: enquiryTransitions(),
}
function enquiryTransitions(): Record<string, string[]> {
  return { new: ['assigned', 'spam'], assigned: ['in_progress', 'spam'], in_progress: ['awaiting_reply', 'resolved'],
    awaiting_reply: ['in_progress', 'resolved'], resolved: ['closed', 'in_progress'], spam: ['closed'], closed: ['archived', 'assigned'], archived: [] }
}
export function nextStatuses(kind: Kind, status: string, mode: string) {
  const allowed = transitions[kind][status] || []
  return kind === 'admission' && mode === 'interest_open' ? allowed.filter((s) => s !== 'under_review') : allowed
}
export function dayInIndia(offset = 0, now = Date.now()) {
  return new Date(now + (offset * 24 * 60 + 330) * 60_000).toISOString().slice(0, 10)
}
export function validVisitDate(value: unknown, blackouts: string[], now = Date.now()) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value &&
    value >= dayInIndia(1, now) && value <= dayInIndia(30, now) && !blackouts.includes(value)
}
export function label(value: string) {
  return value.replaceAll('_', ' ').replace(/^./, (s) => s.toUpperCase())
}
export const isObject = (data: unknown): data is Record<string, unknown> =>
  !!data && typeof data === 'object' && !Array.isArray(data)

export class IntakeError extends Error {
  constructor(readonly status: number, message: string, readonly field?: string) { super(message) }
}
const invalid = (message: string, field?: string): never => { throw new IntakeError(422, message, field) }
export function checkSubmission(kind: Kind, data: unknown, mode: string, blackouts: string[], now = Date.now()) {
  if (!isObject(data)) throw new IntakeError(400, 'Use the sample form to send a request.')
  const keys = ['formVersion', 'noticeVersion', 'mode', 'profile', 'consent', 'idempotencyKey', 'website', ...choices[kind].map((c) => c.key)]
  if (kind === 'visit') keys.push('preferredDate')
  if (kind === 'admission') keys.push('authority')
  if (Object.keys(data).some((key) => !keys.includes(key)) || data.website) invalid('Use only the sample fields shown on this form.')
  if (data.formVersion !== FORM_VERSION || data.noticeVersion !== NOTICE || data.mode !== mode) {
    throw new IntakeError(409, 'This form has changed. Reload the page and review the current example.')
  }
  if (typeof data.idempotencyKey !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(data.idempotencyKey)) {
    invalid('Reload the form to start a new example.')
  }
  if (!profiles.includes(String(data.profile)) || typeof data.profile !== 'string') invalid('Choose an example profile.', 'profile')
  const fields: Record<string, string | boolean> = { profile: data.profile as string }
  for (const choice of choices[kind]) {
    const value = data[choice.key]
    if (typeof value !== 'string' || !choice.options.includes(value)) invalid('Choose one of the listed options.', choice.key)
    fields[choice.key] = value as string
  }
  if (kind === 'visit') {
    if (!validVisitDate(data.preferredDate, blackouts, now)) invalid('Choose an available date in the next 30 days, starting tomorrow in India.', 'preferredDate')
    fields.preferredDate = data.preferredDate as string
  }
  if (kind === 'admission') {
    const behalf = data.relationship !== 'Myself'
    if ((behalf && data.authority !== true) || (!behalf && data.authority !== undefined && data.authority !== false)) invalid('Review the authority acknowledgement for this example.', 'authority')
    fields.authority = behalf
  }
  if (data.consent !== true) invalid('Please acknowledge the sample privacy notice.', 'consent')
  return { fields, key: data.idempotencyKey as string }
}
