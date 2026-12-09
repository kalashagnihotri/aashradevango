import { execFileSync } from 'node:child_process'

const initialize = process.env.AASHRAYALAYA_INITIALIZE_CMS === '1'
const migrate = initialize || process.env.AASHRAYALAYA_MIGRATE_CMS === '1'

const visualPreview = process.env.VERCEL_ENV === 'preview' && process.env.AASHRAYALAYA_VISUAL_PREVIEW === '1'

if (migrate && !visualPreview) {
  const database = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!database || !process.env.APP_ORIGIN?.startsWith('https://') || process.env.LOCAL_DEMO === 'true') {
    throw new Error('Hosted CMS migrations require an HTTPS app origin and its dedicated database.')
  }
  if (initialize && (!process.env.AASHRAYALAYA_ADMIN_EMAIL || !process.env.AASHRAYALAYA_ADMIN_PASSWORD)) {
    throw new Error('Hosted CMS initialization requires administrator credentials.')
  }

  const common = { env: { ...process.env, PAYLOAD_CONFIG_PATH: 'src/payload.config.ts', DATABASE_URL: database }, stdio: 'inherit' }
  execFileSync(process.execPath, ['--import', 'tsx', 'node_modules/payload/bin.js', 'migrate', '--disable-transpile'], common)
  if (initialize) execFileSync(process.execPath, ['--import', 'tsx', 'scripts/bootstrap-hosted.ts'], common)
}

if (process.env.VERCEL_ENV === 'production' && process.env.AASHRAYALAYA_TEST_STUDIO_ORIGIN) {
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/bootstrap-test-studio.ts'], {
    env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL },
    stdio: 'inherit',
  })
}
