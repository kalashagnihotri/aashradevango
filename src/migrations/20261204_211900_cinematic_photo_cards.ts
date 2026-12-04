import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_website_cinematic_gallery_cards_photo" AS ENUM('hills', 'portrait', 'hands', 'room', 'village');
  CREATE TYPE "public"."enum__website_v_version_cinematic_gallery_cards_photo" AS ENUM('hills', 'portrait', 'hands', 'room', 'village');
  CREATE TABLE "website_cinematic_gallery_cards" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "description" varchar NOT NULL,
    "photo" "enum_website_cinematic_gallery_cards_photo",
    "asset_id" integer
  );

  CREATE TABLE "_website_v_version_cinematic_gallery_cards" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "description" varchar NOT NULL,
    "photo" "enum__website_v_version_cinematic_gallery_cards_photo",
    "asset_id" integer,
    "_uuid" varchar
  );

  ALTER TABLE "website" ADD COLUMN "cinematic_gallery_count" numeric;
  ALTER TABLE "_website_v" ADD COLUMN "version_cinematic_gallery_count" numeric;
  ALTER TABLE "website_cinematic_gallery_cards" ADD CONSTRAINT "website_cinematic_gallery_cards_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_cinematic_gallery_cards" ADD CONSTRAINT "website_cinematic_gallery_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_cinematic_gallery_cards" ADD CONSTRAINT "_website_v_version_cinematic_gallery_cards_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_cinematic_gallery_cards" ADD CONSTRAINT "_website_v_version_cinematic_gallery_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "website_cinematic_gallery_cards_order_idx" ON "website_cinematic_gallery_cards" USING btree ("_order");
  CREATE INDEX "website_cinematic_gallery_cards_parent_id_idx" ON "website_cinematic_gallery_cards" USING btree ("_parent_id");
  CREATE INDEX "website_cinematic_gallery_cards_asset_idx" ON "website_cinematic_gallery_cards" USING btree ("asset_id");
  CREATE INDEX "_website_v_version_cinematic_gallery_cards_order_idx" ON "_website_v_version_cinematic_gallery_cards" USING btree ("_order");
  CREATE INDEX "_website_v_version_cinematic_gallery_cards_parent_id_idx" ON "_website_v_version_cinematic_gallery_cards" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_cinematic_gallery_cards_asset_idx" ON "_website_v_version_cinematic_gallery_cards" USING btree ("asset_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "website_cinematic_gallery_cards" CASCADE;
  DROP TABLE "_website_v_version_cinematic_gallery_cards" CASCADE;
  ALTER TABLE "website" DROP COLUMN "cinematic_gallery_count";
  ALTER TABLE "_website_v" DROP COLUMN "version_cinematic_gallery_count";
  DROP TYPE "public"."enum_website_cinematic_gallery_cards_photo";
  DROP TYPE "public"."enum__website_v_version_cinematic_gallery_cards_photo";`)
}
