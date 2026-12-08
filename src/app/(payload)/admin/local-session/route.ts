import { generatePayloadCookie, getPayload } from 'payload'
import { localAdminCredentials } from '@/cms/local-admin'
import config from '@/payload.config'

const noStore = { 'Cache-Control': 'private, no-store' }

export async function GET(request: Request) {
  const demo = localAdminCredentials(request.headers)
  if (!demo) return new Response(null, { status: 404, headers: noStore })

  const requestUrl = new URL(request.url)
  const path = requestUrl.searchParams.get('redirect')
  const requested = path && URL.parse(path, demo.origin)
  const destination = requested && requested.origin === demo.origin.origin &&
    /^\/admin\/(?:studio|collections|globals|account|operations)(?:\/|$)/.test(requested.pathname)
    ? requested : new URL('/admin', demo.origin)

  let cookie: string | undefined
  try {
    const payload = await getPayload({ config })
    const result = await payload.login({ collection: 'users', data: { email: demo.email, password: demo.password } })
    if (result.user?.role === 'admin' && result.token) {
      cookie = generatePayloadCookie({
        collectionAuthConfig: payload.collections.users.config.auth,
        cookiePrefix: payload.config.cookiePrefix,
        token: result.token,
      })
    }
  } catch {
    // Keep the standard sign-in reachable if the local demo account isn't ready.
  }

  return new Response(null, {
    status: 303,
    headers: {
      ...noStore,
      Location: cookie ? destination.pathname + destination.search : '/admin/login?manual=1',
      ...(cookie ? { 'Set-Cookie': cookie } : {}),
    },
  })
}
