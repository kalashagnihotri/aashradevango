import type { NextRequest } from 'next/server'
import { demoSession, sessionHeaders, studioDestination } from '@/cms/demo-session'
import { hostedTestEditorEmail, hostedTestStudioRequest } from '@/cms/hosted-test-studio'

export async function GET(request: NextRequest) {
  const origin = hostedTestStudioRequest(request.headers)
  const password = process.env.AASHRAYALAYA_TEST_STUDIO_PASSWORD
  if (!origin || !password || password.length < 32) {
    return new Response(null, { status: 404, headers: sessionHeaders })
  }

  const destination = studioDestination(request, origin)
  if (request.cookies.has('payload-token')) {
    return new Response(null, { status: 303, headers: { ...sessionHeaders, Location: destination } })
  }
  return demoSession(request, { email: hostedTestEditorEmail, password, origin }, 'editor')
}
