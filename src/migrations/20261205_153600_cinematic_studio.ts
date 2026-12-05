import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({db}:MigrateUpArgs) {
  await db.execute(sql`
    ALTER TABLE "website" ADD COLUMN "cinematic_studio" jsonb;
    ALTER TABLE "_website_v" ADD COLUMN "version_cinematic_studio" jsonb;
    ALTER TABLE "website_cinematic_gallery_cards" ADD COLUMN "enabled" boolean DEFAULT true;
    ALTER TABLE "_website_v_version_cinematic_gallery_cards" ADD COLUMN "enabled" boolean DEFAULT true;
  `)
}

export async function down({db}:MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE "_website_v_version_cinematic_gallery_cards" DROP COLUMN "enabled";
    ALTER TABLE "website_cinematic_gallery_cards" DROP COLUMN "enabled";
    ALTER TABLE "_website_v" DROP COLUMN "version_cinematic_studio";
    ALTER TABLE "website" DROP COLUMN "cinematic_studio";
  `)
}
