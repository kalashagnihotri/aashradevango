import { demoSession, sessionHeaders } from '@/cms/demo-session'
import { localAdminCredentials } from '@/cms/local-admin'

export async function GET(request: Request) {
  const demo = localAdminCredentials(request.headers)
  if (!demo) return new Response(null, { status: 404, headers: sessionHeaders })
  return demoSession(request, demo, 'admin')
}
