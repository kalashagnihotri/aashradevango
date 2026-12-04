import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('.local', { recursive: true, mode: 0o700 })
if (!existsSync('.env')) {
  const secret = () => randomBytes(32).toString('hex')
  const settings = [
    'LOCAL_DEMO=true','APP_ORIGIN=http://127.0.0.1:3001',
    'DATABASE_URL=postgres://foundation:'+secret()+'@127.0.0.1:55438/foundation',
    'PAYLOAD_SECRET='+secret(),'DEMO_WEBHOOK_SECRET='+secret(),
    'DEV_ADMIN_EMAIL=admin@example.test','DEV_ADMIN_PASSWORD='+secret(),
    'CMS_MEDIA_DIR=.local/media','NEXT_TELEMETRY_DISABLED=1',
  ]
  writeFileSync('.env', settings.join('\n')+'\n', { mode: 0o600, flag:'wx' })
}
console.log('Local settings ready. Run the database, then seed.')
