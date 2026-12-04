import EmbeddedPostgres from 'embedded-postgres'
import pg from 'pg'
import {existsSync} from 'node:fs'
const url = new URL(process.env.DATABASE_URL)
if (url.hostname !== '127.0.0.1' || process.env.LOCAL_DEMO !== 'true') throw Error('Local database required')
const directory = '.local/postgres'
const db = new EmbeddedPostgres({
  databaseDir:directory,user:decodeURIComponent(url.username),password:decodeURIComponent(url.password),
  port:Number(url.port),persistent:true,initdbFlags:['--auth-host=scram-sha-256','--auth-local=scram-sha-256'],
  postgresFlags:['-c','listen_addresses=127.0.0.1','-c','unix_socket_directories='],
})
if (!existsSync(directory+'/PG_VERSION')) await db.initialise()
await db.start()
try {
  const admin = new pg.Client({connectionString:new URL('/postgres',url).href})
  await admin.connect()
  if (!(await admin.query("SELECT 1 FROM pg_database WHERE datname='foundation'")).rowCount) await admin.query('CREATE DATABASE foundation')
  await admin.end()
  console.log('PostgreSQL is ready on loopback.')
  await new Promise(resolve=>{process.once('SIGTERM',resolve);process.once('SIGINT',resolve)})
} finally { await db.stop() }
