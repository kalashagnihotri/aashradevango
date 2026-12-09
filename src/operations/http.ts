import { getPayload } from 'payload'
import config from '@payload-config'
import { IntakeError, isObject } from './model'
import { hostedTestStudioRequest } from '@/cms/hosted-test-studio'

export const database = () => getPayload({ config })
export const reply = (data: unknown, status = 200, additional: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', ...additional } })

export function failure(error: unknown) {
  if (error instanceof IntakeError) return reply({ ok: false, message: error.message, field: error.field }, error.status, error.status === 429 ? { 'Retry-After': '60' } : {})
  return reply({ ok: false, message: 'The test queue is temporarily unavailable. Try sending your example again.' }, 503)
}
export async function readBody(req: Request, allowForm = false) {
  const origin = req.headers.get('origin')
  const hostedOrigin = hostedTestStudioRequest(req.headers)?.origin
  const expectedOrigin = hostedOrigin ?? new URL(process.env.APP_ORIGIN || req.url).origin
  const type = req.headers.get('content-type')?.split(';')[0].trim()
  const form = allowForm && type === 'application/x-www-form-urlencoded'
  if ((origin && origin !== expectedOrigin) || req.headers.get('sec-fetch-site') === 'cross-site' || ((form || hostedOrigin) && !origin)) throw new IntakeError(403, 'Open the form on this site to continue.')
  if (!form && type !== 'application/json') throw new IntakeError(415, 'This endpoint accepts the sample form format.')
  const max = 4096
  if (Number(req.headers.get('content-length')) > max) throw new IntakeError(413, 'The example is too large.')
  const reader = req.body?.getReader()
  if (!reader) throw new IntakeError(400, 'The example body is missing.')
  const chunks: Uint8Array[] = []
  let bytes = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > max) { await reader.cancel(); throw new IntakeError(413, 'The example is too large.') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  const text = Buffer.concat(chunks).toString('utf8')
  let data: unknown
  if (form) {
    const entries = new URLSearchParams(text)
    if (new Set(entries.keys()).size !== [...entries].length) throw new IntakeError(422, 'Submit each example field once.')
    data = Object.fromEntries(entries)
    for (const name of ['consent', 'authority']) if (isObject(data) && data[name] !== undefined) data[name] = data[name] === 'on'
  } else {
    try { data = JSON.parse(text) } catch { throw new IntakeError(400, 'The example could not be read.') }
  }
  if (!isObject(data)) throw new IntakeError(400, 'Use the sample form to send a request.')
  return { data, form }
}
