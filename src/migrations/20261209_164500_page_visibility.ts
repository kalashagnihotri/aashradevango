import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN "hidden" boolean DEFAULT false;
    ALTER TABLE "_pages_v" ADD COLUMN "version_hidden" boolean DEFAULT false;
  `)
}

export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE "_pages_v" DROP COLUMN "version_hidden";
    ALTER TABLE "pages" DROP COLUMN "hidden";
  `)
}
