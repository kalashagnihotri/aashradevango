import { getPayload } from 'payload'
import { z } from 'zod'
import config from '@/payload.config'
import { recordTraffic, trafficOrigin, validTrafficProof } from '@/traffic/server'

const event = z.strictObject({
  path: z.string().max(200).regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/),
  proof: z.string().length(64),
  source: z.enum(['direct', 'search', 'social', 'referral']),
  visit: z.boolean(),
})

export async function POST(request: Request) {
  const origin = trafficOrigin(request.headers)
  if (!origin || request.headers.get('origin') !== origin.origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return new Response(null, { status: 403 })
  }
  const length = Number(request.headers.get('content-length'))
  if (!Number.isInteger(length) || length < 1 || length > 1024) return new Response(null, { status: 400 })
  const data = event.safeParse(await request.json().catch(() => null))
  if (!data.success) return new Response(null, { status: 400 })
  const { path, proof, source, visit } = data.data
  if (!validTrafficProof(path, proof, request.headers)) return new Response(null, { status: 403 })
  try {
    await recordTraffic(await getPayload({ config }), path, visit ? source : 'direct', visit)
    return new Response(null, { status: 204 })
  } catch {
    console.warn('Website traffic could not be recorded.')
    return new Response(null, { status: 503 })
  }
}
