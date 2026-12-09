import { NextResponse, type NextRequest } from 'next/server'
import { hostedTestStudioRequest } from './cms/hosted-test-studio'
import { localAdminCredentials } from './cms/local-admin'

export const config = { matcher: ['/admin/:path*'] }

const localWorkspace = /^\/admin(?:\/(?:login|studio|operations|collections|globals|account)(?:\/|$)|$)/
const testWorkspace = /^\/admin(?:\/(?:studio|operations\/inbox|collections\/(?:pages|media|site-releases|admission-requests|visit-requests)|globals\/website)(?:\/|$)|$)/
const accountPages = /^\/admin\/(?:login|logout|account|forgot|reset|verify|create-first-user|collections\/users)(?:\/|$)/

export function proxy(request: NextRequest) {
  if (request.method !== 'GET') return
  const { pathname, search, searchParams } = request.nextUrl
  const hasSession = request.cookies.has('payload-token')
  const hosted = hostedTestStudioRequest(request.headers)

  if (hosted) {
    if (accountPages.test(pathname)) {
      const response = NextResponse.redirect(new URL('/admin', hosted), { headers: { 'Cache-Control': 'private, no-store' } })
      // An expired or revoked session can arrive at the login route via Payload.
      if (pathname === '/admin/login' && hasSession) response.cookies.delete('payload-token')
      return response
    }
    if (hasSession || !testWorkspace.test(pathname)) return
    const session = new URL('/admin/test-session', hosted)
    session.searchParams.set('redirect', pathname + search)
    return NextResponse.redirect(session, { headers: { 'Cache-Control': 'private, no-store' } })
  }

  const local = localAdminCredentials(request.headers)
  if (!local || !localWorkspace.test(pathname) || searchParams.get('manual') === '1') return
  const signIn = pathname === '/admin/login'
  if (hasSession && !signIn) return
  const destination = signIn ? searchParams.get('redirect') : pathname + search
  const session = new URL('/admin/local-session', local.origin)
  if (destination) session.searchParams.set('redirect', destination)
  return NextResponse.redirect(session, { headers: { 'Cache-Control': 'private, no-store' } })
}
