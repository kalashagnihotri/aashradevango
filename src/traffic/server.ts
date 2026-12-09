import { createHmac, timingSafeEqual } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { hostedTestStudioRequest } from '@/cms/hosted-test-studio'
import { dayInIndia } from '@/operations/model'
import { localDemo } from '@/operations/storage'

export const sources = {
  direct: 'Direct or unknown',
  search: 'Search',
  social: 'Social media',
  referral: 'Other websites',
} as const

export function trafficOrigin(headers: Headers) {
  const test = hostedTestStudioRequest(headers)
  if (test) return test
  if (!localDemo() && (process.env.VERCEL_ENV === 'preview' || process.env.AASHRAYALAYA_ANALYTICS !== '1')) return
  const origin = URL.parse(process.env.APP_ORIGIN ?? '')
  if (origin?.host === headers.get('host')) return origin
}

export function trafficProof(path: string, headers: Headers) {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret || !trafficOrigin(headers)) return
  return createHmac('sha256', secret).update('site-traffic:' + path).digest('hex')
}

export function validTrafficProof(path: string, proof: string, headers: Headers) {
  if (!/^[\da-f]{64}$/.test(proof)) return false
  const expected = trafficProof(path, headers)
  return !!expected && timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(proof, 'hex'))
}

export async function recordTraffic(payload: Payload, path: string, source: keyof typeof sources, startsVisit: boolean) {
  await payload.db.drizzle.execute(sql`
    INSERT INTO site_traffic (day, path, source, views, visits)
    VALUES (${dayInIndia()}, ${path}, ${source}, 1, ${startsVisit ? 1 : 0})
    ON CONFLICT (day, path, source) DO UPDATE SET
      views = site_traffic.views + 1, visits = site_traffic.visits + EXCLUDED.visits
  `)
}

type TrafficRow = {
  day: string | null
  path: string | null
  source: keyof typeof sources | null
  first_day: string | null
  views: number
  visits: number
}

export type TrafficPeriod = 7 | 30

export async function readTraffic(payload: Payload, period: TrafficPeriod) {
  const now = Date.now()
  const dates = Array.from({ length: period }, (_, index) => dayInIndia(index + 1 - period, now))
  const result = await payload.db.drizzle.execute<TrafficRow>(sql`
    SELECT day, path, source, (SELECT MIN(day) FROM site_traffic) AS first_day,
      COALESCE(SUM(views), 0)::float8 AS views,
      COALESCE(SUM(visits), 0)::float8 AS visits
    FROM site_traffic
    WHERE day BETWEEN ${dates[0]} AND ${dates[period - 1]}
    GROUP BY GROUPING SETS ((), (day), (path), (source))
  `)
  const rows = result.rows
  const total = rows.find(row => !row.day && !row.path && !row.source)
  const byDay = new Map(rows.filter(row => row.day).map(row => [row.day, row]))
  return {
    firstDay: total?.first_day ?? null,
    views: total?.views ?? 0,
    visits: total?.visits ?? 0,
    daily: dates.map(day => ({ day, views: byDay.get(day)?.views ?? 0, visits: byDay.get(day)?.visits ?? 0 })),
    pages: rows.flatMap(row => row.path ? [{ path: row.path, count: row.views }] : [])
      .sort((a, b) => b.count - a.count || a.path.localeCompare(b.path)).slice(0, 5),
    sources: rows.flatMap(row => row.source && row.visits ? [{ source: row.source, count: row.visits }] : [])
      .sort((a, b) => b.count - a.count || a.source.localeCompare(b.source)),
  }
}

export type TrafficReport = Awaited<ReturnType<typeof readTraffic>>
