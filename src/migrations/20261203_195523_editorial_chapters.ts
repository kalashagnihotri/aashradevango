import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_sections_items_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum_pages_sections_items_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  CREATE TYPE "public"."enum_pages_sections_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  CREATE TYPE "public"."enum_pages_sections_motion_preset" AS ENUM('none', 'micro', 'imageReveal', 'headlineAccent', 'depth', 'shelterScene');
  CREATE TYPE "public"."enum_pages_hero_variant" AS ENUM('threshold', 'landscape');
  CREATE TYPE "public"."enum_pages_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  CREATE TYPE "public"."enum__pages_v_version_sections_items_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum__pages_v_version_sections_items_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  CREATE TYPE "public"."enum__pages_v_version_sections_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  CREATE TYPE "public"."enum__pages_v_version_sections_motion_preset" AS ENUM('none', 'micro', 'imageReveal', 'headlineAccent', 'depth', 'shelterScene');
  CREATE TYPE "public"."enum__pages_v_version_hero_variant" AS ENUM('threshold', 'landscape');
  CREATE TYPE "public"."enum__pages_v_version_image_crop" AS ENUM('natural', 'portrait', 'landscape', 'square');
  ALTER TYPE "public"."enum_pages_sections_kind" ADD VALUE 'participation';
  ALTER TYPE "public"."enum_pages_sections_kind" ADD VALUE 'trust';
  ALTER TYPE "public"."enum_pages_sections_kind" ADD VALUE 'closing';
  ALTER TYPE "public"."enum_pages_sections_variant" ADD VALUE 'reverse';
  ALTER TYPE "public"."enum__pages_v_version_sections_kind" ADD VALUE 'participation';
  ALTER TYPE "public"."enum__pages_v_version_sections_kind" ADD VALUE 'trust';
  ALTER TYPE "public"."enum__pages_v_version_sections_kind" ADD VALUE 'closing';
  ALTER TYPE "public"."enum__pages_v_version_sections_variant" ADD VALUE 'reverse';
  CREATE TABLE "website_footer_groups_links" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "href" varchar NOT NULL
  );

  CREATE TABLE "website_footer_groups" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL
  );

  CREATE TABLE "_website_v_version_footer_groups_links" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "href" varchar NOT NULL,
    "_uuid" varchar
  );

  CREATE TABLE "_website_v_version_footer_groups" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "_uuid" varchar
  );

  ALTER TABLE "pages_sections_items" ADD COLUMN "asset_id" integer;
  ALTER TABLE "pages_sections_items" ADD COLUMN "focal_x" numeric DEFAULT 0.5;
  ALTER TABLE "pages_sections_items" ADD COLUMN "focal_y" numeric DEFAULT 0.5;
  ALTER TABLE "pages_sections_items" ADD COLUMN "image" "enum_pages_sections_items_image";
  ALTER TABLE "pages_sections_items" ADD COLUMN "image_alt" varchar;
  ALTER TABLE "pages_sections_items" ADD COLUMN "image_caption" varchar;
  ALTER TABLE "pages_sections_items" ADD COLUMN "image_crop" "enum_pages_sections_items_image_crop";
  ALTER TABLE "pages_sections" ADD COLUMN "image_crop" "enum_pages_sections_image_crop";
  ALTER TABLE "pages_sections" ADD COLUMN "motion_preset" "enum_pages_sections_motion_preset";
  ALTER TABLE "pages_sections" ADD COLUMN "motion_duration" numeric;
  ALTER TABLE "pages" ADD COLUMN "hero_variant" "enum_pages_hero_variant";
  ALTER TABLE "pages" ADD COLUMN "image_crop" "enum_pages_image_crop";
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "asset_id" integer;
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "focal_x" numeric DEFAULT 0.5;
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "focal_y" numeric DEFAULT 0.5;
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "image" "enum__pages_v_version_sections_items_image";
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "image_alt" varchar;
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "image_caption" varchar;
  ALTER TABLE "_pages_v_version_sections_items" ADD COLUMN "image_crop" "enum__pages_v_version_sections_items_image_crop";
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "image_crop" "enum__pages_v_version_sections_image_crop";
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "motion_preset" "enum__pages_v_version_sections_motion_preset";
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "motion_duration" numeric;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_variant" "enum__pages_v_version_hero_variant";
  ALTER TABLE "_pages_v" ADD COLUMN "version_image_crop" "enum__pages_v_version_image_crop";
  ALTER TABLE "website_footer_groups_links" ADD CONSTRAINT "website_footer_groups_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_footer_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_footer_groups" ADD CONSTRAINT "website_footer_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_footer_groups_links" ADD CONSTRAINT "_website_v_version_footer_groups_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v_version_footer_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_footer_groups" ADD CONSTRAINT "_website_v_version_footer_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "website_footer_groups_links_order_idx" ON "website_footer_groups_links" USING btree ("_order");
  CREATE INDEX "website_footer_groups_links_parent_id_idx" ON "website_footer_groups_links" USING btree ("_parent_id");
  CREATE INDEX "website_footer_groups_order_idx" ON "website_footer_groups" USING btree ("_order");
  CREATE INDEX "website_footer_groups_parent_id_idx" ON "website_footer_groups" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_footer_groups_links_order_idx" ON "_website_v_version_footer_groups_links" USING btree ("_order");
  CREATE INDEX "_website_v_version_footer_groups_links_parent_id_idx" ON "_website_v_version_footer_groups_links" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_footer_groups_order_idx" ON "_website_v_version_footer_groups" USING btree ("_order");
  CREATE INDEX "_website_v_version_footer_groups_parent_id_idx" ON "_website_v_version_footer_groups" USING btree ("_parent_id");
  ALTER TABLE "pages_sections_items" ADD CONSTRAINT "pages_sections_items_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections_items" ADD CONSTRAINT "_pages_v_version_sections_items_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_sections_items_asset_idx" ON "pages_sections_items" USING btree ("asset_id");
  CREATE INDEX "_pages_v_version_sections_items_asset_idx" ON "_pages_v_version_sections_items" USING btree ("asset_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "website_footer_groups_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_footer_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_website_v_version_footer_groups_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_website_v_version_footer_groups" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "website_footer_groups_links" CASCADE;
  DROP TABLE "website_footer_groups" CASCADE;
  DROP TABLE "_website_v_version_footer_groups_links" CASCADE;
  DROP TABLE "_website_v_version_footer_groups" CASCADE;
  ALTER TABLE "pages_sections_items" DROP CONSTRAINT "pages_sections_items_asset_id_media_id_fk";

  ALTER TABLE "_pages_v_version_sections_items" DROP CONSTRAINT "_pages_v_version_sections_items_asset_id_media_id_fk";

  ALTER TABLE "pages_sections" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_sections_kind";
  CREATE TYPE "public"."enum_pages_sections_kind" AS ENUM('editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories');
  ALTER TABLE "pages_sections" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_pages_sections_kind" USING "kind"::"public"."enum_pages_sections_kind";
  ALTER TABLE "pages_sections" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_sections_variant";
  CREATE TYPE "public"."enum_pages_sections_variant" AS ENUM('standard', 'inset', 'split');
  ALTER TABLE "pages_sections" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_sections_variant" USING "variant"::"public"."enum_pages_sections_variant";
  ALTER TABLE "_pages_v_version_sections" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_version_sections_kind";
  CREATE TYPE "public"."enum__pages_v_version_sections_kind" AS ENUM('editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories');
  ALTER TABLE "_pages_v_version_sections" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__pages_v_version_sections_kind" USING "kind"::"public"."enum__pages_v_version_sections_kind";
  ALTER TABLE "_pages_v_version_sections" ALTER COLUMN "variant" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_version_sections_variant";
  CREATE TYPE "public"."enum__pages_v_version_sections_variant" AS ENUM('standard', 'inset', 'split');
  ALTER TABLE "_pages_v_version_sections" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_version_sections_variant" USING "variant"::"public"."enum__pages_v_version_sections_variant";
  DROP INDEX "pages_sections_items_asset_idx";
  DROP INDEX "_pages_v_version_sections_items_asset_idx";
  ALTER TABLE "pages_sections_items" DROP COLUMN "asset_id";
  ALTER TABLE "pages_sections_items" DROP COLUMN "focal_x";
  ALTER TABLE "pages_sections_items" DROP COLUMN "focal_y";
  ALTER TABLE "pages_sections_items" DROP COLUMN "image";
  ALTER TABLE "pages_sections_items" DROP COLUMN "image_alt";
  ALTER TABLE "pages_sections_items" DROP COLUMN "image_caption";
  ALTER TABLE "pages_sections_items" DROP COLUMN "image_crop";
  ALTER TABLE "pages_sections" DROP COLUMN "image_crop";
  ALTER TABLE "pages_sections" DROP COLUMN "motion_preset";
  ALTER TABLE "pages_sections" DROP COLUMN "motion_duration";
  ALTER TABLE "pages" DROP COLUMN "hero_variant";
  ALTER TABLE "pages" DROP COLUMN "image_crop";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "asset_id";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "focal_x";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "focal_y";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "image";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "image_alt";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "image_caption";
  ALTER TABLE "_pages_v_version_sections_items" DROP COLUMN "image_crop";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "image_crop";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "motion_preset";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "motion_duration";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_variant";
  ALTER TABLE "_pages_v" DROP COLUMN "version_image_crop";
  DROP TYPE "public"."enum_pages_sections_items_image";
  DROP TYPE "public"."enum_pages_sections_items_image_crop";
  DROP TYPE "public"."enum_pages_sections_image_crop";
  DROP TYPE "public"."enum_pages_sections_motion_preset";
  DROP TYPE "public"."enum_pages_hero_variant";
  DROP TYPE "public"."enum_pages_image_crop";
  DROP TYPE "public"."enum__pages_v_version_sections_items_image";
  DROP TYPE "public"."enum__pages_v_version_sections_items_image_crop";
  DROP TYPE "public"."enum__pages_v_version_sections_image_crop";
  DROP TYPE "public"."enum__pages_v_version_sections_motion_preset";
  DROP TYPE "public"."enum__pages_v_version_hero_variant";
  DROP TYPE "public"."enum__pages_v_version_image_crop";`)
}
