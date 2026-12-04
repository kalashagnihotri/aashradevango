import { execFileSync } from 'node:child_process'

if (process.env.AASHRAYALAYA_INITIALIZE_CMS === '1') {
  const database = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!database || !process.env.APP_ORIGIN?.startsWith('https://') || process.env.LOCAL_DEMO === 'true') {
    throw new Error('Hosted CMS initialization requires an HTTPS app origin and its dedicated database.')
  }
  const credentials = ['AASHRAYALAYA_ADMIN_EMAIL', 'AASHRAYALAYA_ADMIN_PASSWORD']
  for (const key of credentials) {
    if (!process.env[key]) throw new Error('Hosted CMS initialization requires administrator credentials.')
  }

  const common = { env: { ...process.env, PAYLOAD_CONFIG_PATH: 'src/payload.config.ts', DATABASE_URL: database }, stdio: 'inherit' }
  execFileSync(process.execPath, ['--import', 'tsx', 'node_modules/payload/bin.js', 'migrate', '--disable-transpile'], common)
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/bootstrap-hosted.ts'], common)
}
