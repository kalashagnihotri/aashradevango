import { NextResponse, type NextRequest } from 'next/server'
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
  const demo = localAdminCredentials(request.headers)
  if (!demo || request.method !== 'GET' || request.nextUrl.searchParams.get('manual') === '1') return

  const signIn = request.nextUrl.pathname === '/admin/login'
  if (!signIn && request.cookies.has('payload-token')) return

  const destination = signIn
    ? request.nextUrl.searchParams.get('redirect')
    : request.nextUrl.pathname + request.nextUrl.search
  const session = new URL('/admin/local-session', demo.origin)
  if (destination) session.searchParams.set('redirect', destination)
  return NextResponse.redirect(session, { headers: { 'Cache-Control': 'private, no-store' } })
}
