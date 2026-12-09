import { generatePayloadCookie, getPayload } from 'payload'
import config from '@/payload.config'
import { transaction } from '@/operations/storage'

export const sessionHeaders = { 'Cache-Control': 'private, no-store' }

export function studioDestination(request: Request, origin: URL) {
  const path = new URL(request.url).searchParams.get('redirect')
  const requested = path && URL.parse(path, origin)
  return requested && requested.origin === origin.origin &&
    /^\/admin\/(?:studio|collections|globals|account|operations)(?:\/|$)/.test(requested.pathname)
    ? requested.pathname + requested.search : '/admin'
}

type Credentials = { email: string; password: string; origin: URL }

export async function demoSession(request: Request, credentials: Credentials, role: 'admin' | 'editor') {
  const { email, password, origin } = credentials
  let cookie: string | undefined
  try {
    const payload = await getPayload({ config })
    const login = () => ({ collection: 'users' as const, data: { email, password } })
    // The hosted test account can serve several visitors at once. Preserve each session.
    const result = role === 'editor'
      ? await transaction(payload, 'hosted-test-studio-session', req => payload.login({ ...login(), req }))
      : await payload.login(login())
    if (result.user?.role === role && result.token) {
      cookie = generatePayloadCookie({
        collectionAuthConfig: payload.collections.users.config.auth,
        cookiePrefix: payload.config.cookiePrefix,
        token: result.token,
      })
    }
  } catch {
    // The regular sign-in remains available if the demo account is unavailable.
  }

  if (!cookie && role === 'editor') {
    return new Response('Test Studio is temporarily unavailable. Reload to try again.', { status: 503, headers: sessionHeaders })
  }
  return new Response(null, {
    status: 303,
    headers: {
      ...sessionHeaders,
      Location: cookie ? studioDestination(request, origin) : '/admin/login?manual=1',
      ...(cookie ? { 'Set-Cookie': cookie } : {}),
    },
  })
}
