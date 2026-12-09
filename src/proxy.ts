import { NextResponse, type NextRequest } from 'next/server'
import { hostedTestStudioRequest } from './cms/hosted-test-studio'
import { localAdminCredentials } from './cms/local-admin'

export const config = {
  matcher: [
    '/admin',
    '/admin/login',
    '/admin/studio/:path*',
    '/admin/operations/:path*',
    '/admin/collections/:path*',
    '/admin/globals/:path*',
    '/admin/account/:path*',
  ],
}

export function proxy(request: NextRequest) {
  if (request.method !== 'GET' || request.nextUrl.searchParams.get('manual') === '1') return

  const local = localAdminCredentials(request.headers)
  const hosted = hostedTestStudioRequest(request.headers)
  const origin = local?.origin ?? hosted
  if (!origin) return

  const { pathname, search, searchParams } = request.nextUrl
  const signIn = pathname === '/admin/login'
  if (hosted && !signIn && pathname !== '/admin' && !/^\/admin\/(?:studio|collections\/(?:pages|media)|globals\/website)(?:\/|$)/.test(pathname)) return
  if (request.cookies.has('payload-token') && (hosted || !signIn)) return

  const destination = signIn ? searchParams.get('redirect') : pathname + search
  const session = new URL(local ? '/admin/local-session' : '/admin/test-session', origin)
  if (destination) session.searchParams.set('redirect', destination)
  return NextResponse.redirect(session, { headers: { 'Cache-Control': 'private, no-store' } })
}
