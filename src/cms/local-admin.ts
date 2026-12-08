const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]'])

export function localAdminCredentials(headers: Headers) {
  if (process.env.NODE_ENV !== 'development' || process.env.LOCAL_DEMO !== 'true' ||
      process.env.AASHRAYALAYA_LOCAL_ADMIN_AUTO_LOGIN !== '1' || process.env.VERCEL || process.env.VERCEL_ENV) return

  const origin = process.env.APP_ORIGIN && URL.parse(process.env.APP_ORIGIN)
  const database = process.env.DATABASE_URL && URL.parse(process.env.DATABASE_URL)
  const { DEV_ADMIN_EMAIL: email, DEV_ADMIN_PASSWORD: password } = process.env
  if (!origin || origin.protocol !== 'http:' || !loopbackHosts.has(origin.hostname) ||
      headers.get('host') !== origin.host || !database || !loopbackHosts.has(database.hostname) ||
      !email?.endsWith('@example.test') || !password) return

  const site = headers.get('sec-fetch-site')
  const requestOrigin = headers.get('origin')
  if ((site && site !== 'same-origin' && site !== 'none') ||
      (requestOrigin && requestOrigin !== origin.origin)) return
  return { email, password, origin }
}
