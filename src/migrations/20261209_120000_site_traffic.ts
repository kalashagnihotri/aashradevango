import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    CREATE TABLE "site_traffic" (
      "id" serial PRIMARY KEY,
      "day" varchar NOT NULL,
      "path" varchar NOT NULL,
      "source" varchar NOT NULL,
      "views" numeric NOT NULL,
      "visits" numeric NOT NULL
    );
    CREATE UNIQUE INDEX "day_path_source_idx" ON "site_traffic" ("day", "path", "source");
  `)
}

export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`DROP TABLE "site_traffic";`)
}
