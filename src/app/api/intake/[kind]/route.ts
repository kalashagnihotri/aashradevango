import { database, failure, readBody, reply } from '@/operations/http'
import { IntakeError, isKind } from '@/operations/model'
import { submitExample } from '@/operations/service'
import { isHostedIntakeKind, testEnvironment } from '@/operations/storage'

export const dynamic = 'force-dynamic'
export async function POST(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  try {
    const { kind } = await params
    if (!isKind(kind)) throw new IntakeError(404, 'This form could not be found.')
    const scope = testEnvironment(req.headers)
    if (!scope || (scope === 'hosted' && !isHostedIntakeKind(kind))) throw new IntakeError(403, 'This example form is closed.')
    const { data, form } = await readBody(req, true)
    const result = await submitExample(await database(), kind, data, req.headers)
    if (form) {
      return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Example received</title><main><h1>Example received</h1><p>Your reference is <strong>' + result.reference + '</strong>.</p><p>This fictional request is in the test inbox.</p><a href="/">Return to the foundation website</a></main></html>', {
        status: result.duplicate ? 200 : 201, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
      })
    }
    return reply({ ok: true, ...result }, result.duplicate ? 200 : 201)
  } catch (err) { return failure(err) }
}
