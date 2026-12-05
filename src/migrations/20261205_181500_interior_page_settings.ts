import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({db}:MigrateUpArgs) {
  await db.execute(sql`
    CREATE TYPE "enum_pages_interior_layout" AS ENUM ('story','guide','directory','document');
    CREATE TYPE "enum__pages_v_version_interior_layout" AS ENUM ('story','guide','directory','document');
    CREATE TYPE "enum_pages_contents_navigation" AS ENUM ('show','hide');
    CREATE TYPE "enum__pages_v_version_contents_navigation" AS ENUM ('show','hide');
    ALTER TABLE "pages"
      ADD COLUMN "interior_layout" "enum_pages_interior_layout",
      ADD COLUMN "contents_navigation" "enum_pages_contents_navigation",
      ADD COLUMN "breadcrumb_label" varchar;
    ALTER TABLE "_pages_v"
      ADD COLUMN "version_interior_layout" "enum__pages_v_version_interior_layout",
      ADD COLUMN "version_contents_navigation" "enum__pages_v_version_contents_navigation",
      ADD COLUMN "version_breadcrumb_label" varchar;
    ALTER TABLE "website"
      ADD COLUMN "header_action_enabled" boolean DEFAULT true,
      ADD COLUMN "header_action_label" varchar,
      ADD COLUMN "header_action_href" varchar;
    ALTER TABLE "_website_v"
      ADD COLUMN "version_header_action_enabled" boolean DEFAULT true,
      ADD COLUMN "version_header_action_label" varchar,
      ADD COLUMN "version_header_action_href" varchar;
  `)
}

export async function down({db}:MigrateDownArgs) {
  await db.execute(sql`
    ALTER TABLE "_website_v" DROP COLUMN "version_header_action_enabled", DROP COLUMN "version_header_action_label", DROP COLUMN "version_header_action_href";
    ALTER TABLE "website" DROP COLUMN "header_action_enabled", DROP COLUMN "header_action_label", DROP COLUMN "header_action_href";
    ALTER TABLE "_pages_v" DROP COLUMN "version_interior_layout", DROP COLUMN "version_contents_navigation", DROP COLUMN "version_breadcrumb_label";
    ALTER TABLE "pages" DROP COLUMN "interior_layout", DROP COLUMN "contents_navigation", DROP COLUMN "breadcrumb_label";
    DROP TYPE "enum__pages_v_version_contents_navigation";
    DROP TYPE "enum_pages_contents_navigation";
    DROP TYPE "enum__pages_v_version_interior_layout";
    DROP TYPE "enum_pages_interior_layout";
  `)
}
