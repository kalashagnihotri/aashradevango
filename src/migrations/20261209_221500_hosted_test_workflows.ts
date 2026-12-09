import { readFile } from 'node:fs/promises'
import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    ALTER TABLE "admission_requests" ADD COLUMN IF NOT EXISTS "hosted_example" boolean DEFAULT false;
    ALTER TABLE "visit_requests" ADD COLUMN IF NOT EXISTS "hosted_example" boolean DEFAULT false;
  `)
  await db.execute(sql.raw(await readFile('src/finance/schema.sql', 'utf8')))
}

export async function down({ db }: MigrateDownArgs) {
  // Keep provenance and the simulator ledger so a rollback preserves records.
  await db.execute(sql`SELECT 1;`)
}
