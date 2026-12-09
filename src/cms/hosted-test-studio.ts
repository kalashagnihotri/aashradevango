export const hostedTestEditorEmail = 'website-visitor@example.test'

export function hostedTestStudioOrigin(env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV !== 'production' || env.LOCAL_DEMO === 'true' || !env.AASHRAYALAYA_TEST_STUDIO_ORIGIN) return
  const origin = URL.parse(env.AASHRAYALAYA_TEST_STUDIO_ORIGIN)
  if (origin?.protocol === 'https:' && origin.hostname.endsWith('.vercel.app') && !origin.port &&
      origin.href === origin.origin + '/') return origin
}

export function hostedTestStudioRequest(headers: Headers, env: NodeJS.ProcessEnv = process.env) {
  const origin = hostedTestStudioOrigin(env)
  if (!origin || headers.get('host') !== origin.host) return
  const requestOrigin = headers.get('origin')
  if (!requestOrigin || requestOrigin === origin.origin) return origin
}

export function isHostedTestEditor(user: unknown) {
  return typeof user === 'object' && user !== null && 'email' in user && user.email === hostedTestEditorEmail
}
