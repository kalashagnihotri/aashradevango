import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'publisher', 'editor', 'operations', 'finance', 'observer');
  CREATE TYPE "public"."enum_pages_sections_kind" AS ENUM('editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories');
  CREATE TYPE "public"."enum_pages_sections_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum_pages_sections_variant" AS ENUM('standard', 'inset', 'split');
  CREATE TYPE "public"."enum_pages_sections_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_pages_sections_mobile_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_pages_sections_alignment" AS ENUM('start', 'center');
  CREATE TYPE "public"."enum_pages_sections_surface" AS ENUM('paper', 'mist', 'forest');
  CREATE TYPE "public"."enum_pages_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum__pages_v_version_sections_kind" AS ENUM('editorial', 'links', 'faq', 'gallery', 'shelter', 'pathways', 'care', 'notice', 'steps', 'stories');
  CREATE TYPE "public"."enum__pages_v_version_sections_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum__pages_v_version_sections_variant" AS ENUM('standard', 'inset', 'split');
  CREATE TYPE "public"."enum__pages_v_version_sections_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum__pages_v_version_sections_mobile_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum__pages_v_version_sections_alignment" AS ENUM('start', 'center');
  CREATE TYPE "public"."enum__pages_v_version_sections_surface" AS ENUM('paper', 'mist', 'forest');
  CREATE TYPE "public"."enum__pages_v_version_image" AS ENUM('/assets/aashrayalaya/homepage/hero-portrait-1122.webp', '/assets/aashrayalaya/homepage/hero-landscape-crop-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-01-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-02-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-03-1122.webp', '/assets/aashrayalaya/alternatives/hero-alternative-04-1122.webp', '/assets/aashrayalaya/homepage/foothills-699.webp', '/assets/aashrayalaya/alternatives/foothills-haze-763.webp', '/assets/aashrayalaya/homepage/human-connection-304.webp', '/assets/aashrayalaya/about/mission-portrait-272.webp', '/assets/aashrayalaya/care/living-courtyard-311.webp', '/assets/aashrayalaya/care/sheltered-home-359.webp', '/assets/aashrayalaya/care/comfortable-room-328.webp', '/assets/aashrayalaya/care/healthcare-support-289.webp', '/assets/aashrayalaya/care/nourishing-meals-289.webp', '/assets/aashrayalaya/care/garden-activity-245.webp', '/assets/aashrayalaya/care/creative-activity-328.webp', '/assets/aashrayalaya/care/mobility-companionship-312.webp', '/assets/aashrayalaya/care/gentle-assistance-312.webp', '/assets/aashrayalaya/motion/shelter-poster-wide-531.webp', '/assets/aashrayalaya/motion/shelter-poster-portrait-266.webp', '/assets/aashrayalaya/motion/shelter-panorama-1531.webp', '/assets/aashrayalaya/life/tea-and-conversation-590.webp', '/assets/aashrayalaya/life/friends-in-the-garden-404.webp', '/assets/aashrayalaya/life/shared-moments-272.webp', '/assets/aashrayalaya/life/garden-friendship-312.webp', '/assets/aashrayalaya/life/indoor-conversation-245.webp', '/assets/aashrayalaya/support/volunteer-connection-273.webp', '/assets/aashrayalaya/support/garden-volunteering-276.webp', '/assets/aashrayalaya/life/courtyard-walk-276.webp', '/images/belonging.webp', '/images/hills.webp', '/images/companionship.webp', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum_media_provenance" AS ENUM('illustration', 'photograph', 'identity');
  CREATE TYPE "public"."enum_media_status" AS ENUM('pending', 'approved', 'withdrawn');
  CREATE TYPE "public"."enum_site_releases_action" AS ENUM('publish', 'rollback');
  CREATE TYPE "public"."enum_admission_requests_status" AS ENUM('new', 'assigned', 'contacted', 'under_review', 'needs_followup', 'waitlisted', 'accepted', 'declined', 'withdrawn', 'closed', 'archived');
  CREATE TYPE "public"."enum_admission_requests_mode_at_submit" AS ENUM('application_open', 'interest_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_visit_requests_status" AS ENUM('new', 'assigned', 'proposed', 'confirmed', 'completed', 'cancelled', 'no_show', 'archived');
  CREATE TYPE "public"."enum_visit_requests_mode_at_submit" AS ENUM('request_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_volunteer_requests_status" AS ENUM('new', 'assigned', 'contacted', 'screening', 'approved', 'declined', 'withdrawn', 'closed', 'archived');
  CREATE TYPE "public"."enum_volunteer_requests_mode_at_submit" AS ENUM('application_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_partnership_requests_status" AS ENUM('new', 'assigned', 'in_progress', 'awaiting_reply', 'resolved', 'spam', 'closed', 'archived');
  CREATE TYPE "public"."enum_partnership_requests_mode_at_submit" AS ENUM('enquiry_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_general_enquiries_status" AS ENUM('new', 'assigned', 'in_progress', 'awaiting_reply', 'resolved', 'spam', 'closed', 'archived');
  CREATE TYPE "public"."enum_general_enquiries_mode_at_submit" AS ENUM('enquiry_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_workflow_outbox_status" AS ENUM('queued', 'retry', 'delivered', 'dead_letter');
  CREATE TYPE "public"."enum_website_logo" AS ENUM('/assets/aashrayalaya/brand/logo-horizontal.png', '/assets/aashrayalaya/brand/logo-stacked.png', '/assets/aashrayalaya/brand/logo-emblem.png', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum_website_theme_palette" AS ENUM('forest', 'clay', 'ink');
  CREATE TYPE "public"."enum_website_theme_font" AS ENUM('editorial', 'humanist');
  CREATE TYPE "public"."enum_website_theme_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum_website_theme_motion" AS ENUM('off', 'low', 'standard');
  CREATE TYPE "public"."enum__website_v_version_logo" AS ENUM('/assets/aashrayalaya/brand/logo-horizontal.png', '/assets/aashrayalaya/brand/logo-stacked.png', '/assets/aashrayalaya/brand/logo-emblem.png', '/images/foundation.webp', '/images/emblem.webp');
  CREATE TYPE "public"."enum__website_v_version_theme_palette" AS ENUM('forest', 'clay', 'ink');
  CREATE TYPE "public"."enum__website_v_version_theme_font" AS ENUM('editorial', 'humanist');
  CREATE TYPE "public"."enum__website_v_version_theme_density" AS ENUM('compact', 'normal', 'airy');
  CREATE TYPE "public"."enum__website_v_version_theme_motion" AS ENUM('off', 'low', 'standard');
  CREATE TYPE "public"."enum_workflow_policy_admission" AS ENUM('application_open', 'interest_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_workflow_policy_visit" AS ENUM('request_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_workflow_policy_volunteer" AS ENUM('application_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_workflow_policy_partnership" AS ENUM('enquiry_open', 'information_only', 'paused');
  CREATE TYPE "public"."enum_workflow_policy_enquiry" AS ENUM('enquiry_open', 'information_only', 'paused');
  CREATE TABLE "users_sessions" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "created_at" timestamp(3) with time zone,
    "expires_at" timestamp(3) with time zone NOT NULL
  );

  CREATE TABLE "users" (
    "id" serial PRIMARY KEY NOT NULL,
    "role" "enum_users_role" DEFAULT 'observer' NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "email" varchar NOT NULL,
    "reset_password_token" varchar,
    "reset_password_expiration" timestamp(3) with time zone,
    "salt" varchar,
    "hash" varchar,
    "reset_password_requested_at" timestamp(3) with time zone,
    "login_attempts" numeric DEFAULT 0,
    "lock_until" timestamp(3) with time zone
  );

  CREATE TABLE "pages_sections_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "body" varchar,
    "href" varchar
  );

  CREATE TABLE "pages_sections" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "kind" "enum_pages_sections_kind" NOT NULL,
    "title" varchar NOT NULL,
    "body" varchar,
    "href" varchar,
    "label" varchar,
    "asset_id" integer,
    "focal_x" numeric DEFAULT 0.5,
    "focal_y" numeric DEFAULT 0.5,
    "image" "enum_pages_sections_image",
    "image_alt" varchar,
    "image_caption" varchar,
    "video_asset_id" integer,
    "visible" boolean DEFAULT true,
    "variant" "enum_pages_sections_variant",
    "density" "enum_pages_sections_density",
    "mobile_density" "enum_pages_sections_mobile_density",
    "alignment" "enum_pages_sections_alignment",
    "surface" "enum_pages_sections_surface",
    "schema_version" numeric DEFAULT 1
  );

  CREATE TABLE "pages" (
    "id" serial PRIMARY KEY NOT NULL,
    "path" varchar NOT NULL,
    "title" varchar NOT NULL,
    "intro" varchar NOT NULL,
    "eyebrow" varchar,
    "description" varchar,
    "asset_id" integer,
    "focal_x" numeric DEFAULT 0.5,
    "focal_y" numeric DEFAULT 0.5,
    "image" "enum_pages_image",
    "image_alt" varchar,
    "image_caption" varchar,
    "revision" numeric DEFAULT 0,
    "hero_primary_href" varchar,
    "hero_primary_label" varchar,
    "hero_secondary_href" varchar,
    "hero_secondary_label" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "_pages_v_version_sections_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "body" varchar,
    "href" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_sections" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "kind" "enum__pages_v_version_sections_kind" NOT NULL,
    "title" varchar NOT NULL,
    "body" varchar,
    "href" varchar,
    "label" varchar,
    "asset_id" integer,
    "focal_x" numeric DEFAULT 0.5,
    "focal_y" numeric DEFAULT 0.5,
    "image" "enum__pages_v_version_sections_image",
    "image_alt" varchar,
    "image_caption" varchar,
    "video_asset_id" integer,
    "visible" boolean DEFAULT true,
    "variant" "enum__pages_v_version_sections_variant",
    "density" "enum__pages_v_version_sections_density",
    "mobile_density" "enum__pages_v_version_sections_mobile_density",
    "alignment" "enum__pages_v_version_sections_alignment",
    "surface" "enum__pages_v_version_sections_surface",
    "schema_version" numeric DEFAULT 1,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version_path" varchar NOT NULL,
    "version_title" varchar NOT NULL,
    "version_intro" varchar NOT NULL,
    "version_eyebrow" varchar,
    "version_description" varchar,
    "version_asset_id" integer,
    "version_focal_x" numeric DEFAULT 0.5,
    "version_focal_y" numeric DEFAULT 0.5,
    "version_image" "enum__pages_v_version_image",
    "version_image_alt" varchar,
    "version_image_caption" varchar,
    "version_revision" numeric DEFAULT 0,
    "version_hero_primary_href" varchar,
    "version_hero_primary_label" varchar,
    "version_hero_secondary_href" varchar,
    "version_hero_secondary_label" varchar,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "media" (
    "id" serial PRIMARY KEY NOT NULL,
    "alt" varchar NOT NULL,
    "transcript" varchar,
    "caption" varchar,
    "provenance" "enum_media_provenance" DEFAULT 'illustration' NOT NULL,
    "rights" varchar,
    "status" "enum_media_status" DEFAULT 'pending' NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "url" varchar,
    "thumbnail_u_r_l" varchar,
    "filename" varchar,
    "mime_type" varchar,
    "filesize" numeric,
    "width" numeric,
    "height" numeric,
    "focal_x" numeric DEFAULT 0.5,
    "focal_y" numeric DEFAULT 0.5
  );

  CREATE TABLE "site_releases" (
    "id" serial PRIMARY KEY NOT NULL,
    "revision" numeric NOT NULL,
    "schema_version" numeric NOT NULL,
    "action" "enum_site_releases_action" NOT NULL,
    "actor" varchar NOT NULL,
    "checksum" varchar NOT NULL,
    "source_revision" numeric,
    "snapshot" jsonb NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "cms_audit" (
    "id" serial PRIMARY KEY NOT NULL,
    "actor" varchar NOT NULL,
    "action" varchar NOT NULL,
    "resource" varchar NOT NULL,
    "revision_key" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "admission_requests" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "status" "enum_admission_requests_status" NOT NULL,
    "assigned_to_id" integer,
    "revision" numeric NOT NULL,
    "profile" varchar NOT NULL,
    "mode_at_submit" "enum_admission_requests_mode_at_submit" NOT NULL,
    "relationship" varchar NOT NULL,
    "topic" varchar NOT NULL,
    "authority" boolean,
    "form_version" varchar NOT NULL,
    "notice_version" varchar NOT NULL,
    "consented_at" timestamp(3) with time zone NOT NULL,
    "idempotency_hash" varchar NOT NULL,
    "request_hash" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "visit_requests" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "status" "enum_visit_requests_status" NOT NULL,
    "assigned_to_id" integer,
    "revision" numeric NOT NULL,
    "profile" varchar NOT NULL,
    "mode_at_submit" "enum_visit_requests_mode_at_submit" NOT NULL,
    "window" varchar NOT NULL,
    "visitors" varchar NOT NULL,
    "preferred_date" varchar,
    "confirmed_date" varchar,
    "confirmed_window" varchar,
    "form_version" varchar NOT NULL,
    "notice_version" varchar NOT NULL,
    "consented_at" timestamp(3) with time zone NOT NULL,
    "idempotency_hash" varchar NOT NULL,
    "request_hash" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "volunteer_requests" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "status" "enum_volunteer_requests_status" NOT NULL,
    "assigned_to_id" integer,
    "revision" numeric NOT NULL,
    "profile" varchar NOT NULL,
    "mode_at_submit" "enum_volunteer_requests_mode_at_submit" NOT NULL,
    "area" varchar NOT NULL,
    "availability" varchar NOT NULL,
    "form_version" varchar NOT NULL,
    "notice_version" varchar NOT NULL,
    "consented_at" timestamp(3) with time zone NOT NULL,
    "idempotency_hash" varchar NOT NULL,
    "request_hash" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "partnership_requests" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "status" "enum_partnership_requests_status" NOT NULL,
    "assigned_to_id" integer,
    "revision" numeric NOT NULL,
    "profile" varchar NOT NULL,
    "mode_at_submit" "enum_partnership_requests_mode_at_submit" NOT NULL,
    "category" varchar NOT NULL,
    "message" varchar NOT NULL,
    "form_version" varchar NOT NULL,
    "notice_version" varchar NOT NULL,
    "consented_at" timestamp(3) with time zone NOT NULL,
    "idempotency_hash" varchar NOT NULL,
    "request_hash" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "general_enquiries" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "status" "enum_general_enquiries_status" NOT NULL,
    "assigned_to_id" integer,
    "revision" numeric NOT NULL,
    "profile" varchar NOT NULL,
    "mode_at_submit" "enum_general_enquiries_mode_at_submit" NOT NULL,
    "category" varchar NOT NULL,
    "message" varchar NOT NULL,
    "form_version" varchar NOT NULL,
    "notice_version" varchar NOT NULL,
    "consented_at" timestamp(3) with time zone NOT NULL,
    "idempotency_hash" varchar NOT NULL,
    "request_hash" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "case_history" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar NOT NULL,
    "event" varchar NOT NULL,
    "actor" varchar NOT NULL,
    "from_status" varchar,
    "to_status" varchar,
    "detail" varchar,
    "event_key" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "workflow_outbox" (
    "id" serial PRIMARY KEY NOT NULL,
    "reference" varchar,
    "template" varchar,
    "dedup_key" varchar NOT NULL,
    "confirmed_date" varchar,
    "confirmed_window" varchar,
    "status" "enum_workflow_outbox_status" NOT NULL,
    "attempts" numeric NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "workflow_rate_buckets" (
    "id" serial PRIMARY KEY NOT NULL,
    "bucket" varchar NOT NULL,
    "minute" varchar NOT NULL,
    "used" numeric NOT NULL
  );

  CREATE TABLE "giving_policy" (
    "id" serial PRIMARY KEY NOT NULL,
    "scope" varchar DEFAULT 'Local sandbox',
    "one_time" boolean DEFAULT true,
    "recurring" boolean DEFAULT true,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "_giving_policy_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version_scope" varchar DEFAULT 'Local sandbox',
    "version_one_time" boolean DEFAULT true,
    "version_recurring" boolean DEFAULT true,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_kv" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar NOT NULL,
    "data" jsonb NOT NULL
  );

  CREATE TABLE "payload_locked_documents" (
    "id" serial PRIMARY KEY NOT NULL,
    "global_slug" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_locked_documents_rels" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "users_id" integer,
    "pages_id" integer,
    "media_id" integer,
    "site_releases_id" integer,
    "cms_audit_id" integer,
    "admission_requests_id" integer,
    "visit_requests_id" integer,
    "volunteer_requests_id" integer,
    "partnership_requests_id" integer,
    "general_enquiries_id" integer,
    "case_history_id" integer,
    "workflow_outbox_id" integer,
    "workflow_rate_buckets_id" integer,
    "giving_policy_id" integer
  );

  CREATE TABLE "payload_preferences" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar,
    "value" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_preferences_rels" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "users_id" integer
  );

  CREATE TABLE "payload_migrations" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" varchar,
    "batch" numeric,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "website_navigation" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "href" varchar NOT NULL
  );

  CREATE TABLE "website" (
    "id" serial PRIMARY KEY NOT NULL,
    "footer" varchar DEFAULT 'Aashrayalaya Seva Foundation · Mehre, Barsar, Hamirpur, Himachal Pradesh' NOT NULL,
    "logo" "enum_website_logo",
    "revision" numeric DEFAULT 0,
    "theme_palette" "enum_website_theme_palette" DEFAULT 'forest',
    "theme_font" "enum_website_theme_font" DEFAULT 'editorial',
    "theme_density" "enum_website_theme_density" DEFAULT 'normal',
    "theme_heading_scale" numeric DEFAULT 1 NOT NULL,
    "theme_heading_weight" numeric DEFAULT 500 NOT NULL,
    "theme_motion_duration" numeric DEFAULT 350 NOT NULL,
    "theme_body_size" numeric DEFAULT 18 NOT NULL,
    "theme_accent" varchar DEFAULT '#286046' NOT NULL,
    "theme_surface" varchar DEFAULT '#fcfaf3' NOT NULL,
    "theme_ink" varchar DEFAULT '#202f27' NOT NULL,
    "theme_motion" "enum_website_theme_motion" DEFAULT 'low',
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE "_website_v_version_navigation" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "href" varchar NOT NULL,
    "_uuid" varchar
  );

  CREATE TABLE "_website_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "version_footer" varchar DEFAULT 'Aashrayalaya Seva Foundation · Mehre, Barsar, Hamirpur, Himachal Pradesh' NOT NULL,
    "version_logo" "enum__website_v_version_logo",
    "version_revision" numeric DEFAULT 0,
    "version_theme_palette" "enum__website_v_version_theme_palette" DEFAULT 'forest',
    "version_theme_font" "enum__website_v_version_theme_font" DEFAULT 'editorial',
    "version_theme_density" "enum__website_v_version_theme_density" DEFAULT 'normal',
    "version_theme_heading_scale" numeric DEFAULT 1 NOT NULL,
    "version_theme_heading_weight" numeric DEFAULT 500 NOT NULL,
    "version_theme_motion_duration" numeric DEFAULT 350 NOT NULL,
    "version_theme_body_size" numeric DEFAULT 18 NOT NULL,
    "version_theme_accent" varchar DEFAULT '#286046' NOT NULL,
    "version_theme_surface" varchar DEFAULT '#fcfaf3' NOT NULL,
    "version_theme_ink" varchar DEFAULT '#202f27' NOT NULL,
    "version_theme_motion" "enum__website_v_version_theme_motion" DEFAULT 'low',
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "workflow_policy_visit_blackouts" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "date" varchar NOT NULL
  );

  CREATE TABLE "workflow_policy" (
    "id" serial PRIMARY KEY NOT NULL,
    "admission" "enum_workflow_policy_admission" NOT NULL,
    "visit" "enum_workflow_policy_visit" NOT NULL,
    "volunteer" "enum_workflow_policy_volunteer" NOT NULL,
    "partnership" "enum_workflow_policy_partnership" NOT NULL,
    "enquiry" "enum_workflow_policy_enquiry" NOT NULL,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE "workflow_reports" (
    "id" serial PRIMARY KEY NOT NULL,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_sections_items" ADD CONSTRAINT "pages_sections_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_sections" ADD CONSTRAINT "pages_sections_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_sections" ADD CONSTRAINT "pages_sections_video_asset_id_media_id_fk" FOREIGN KEY ("video_asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_sections" ADD CONSTRAINT "pages_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections_items" ADD CONSTRAINT "_pages_v_version_sections_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections" ADD CONSTRAINT "_pages_v_version_sections_asset_id_media_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections" ADD CONSTRAINT "_pages_v_version_sections_video_asset_id_media_id_fk" FOREIGN KEY ("video_asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_sections" ADD CONSTRAINT "_pages_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_asset_id_media_id_fk" FOREIGN KEY ("version_asset_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "admission_requests" ADD CONSTRAINT "admission_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "visit_requests" ADD CONSTRAINT "visit_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "volunteer_requests" ADD CONSTRAINT "volunteer_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partnership_requests" ADD CONSTRAINT "partnership_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "general_enquiries" ADD CONSTRAINT "general_enquiries_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_giving_policy_v" ADD CONSTRAINT "_giving_policy_v_parent_id_giving_policy_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."giving_policy"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_site_releases_fk" FOREIGN KEY ("site_releases_id") REFERENCES "public"."site_releases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cms_audit_fk" FOREIGN KEY ("cms_audit_id") REFERENCES "public"."cms_audit"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_admission_requests_fk" FOREIGN KEY ("admission_requests_id") REFERENCES "public"."admission_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_visit_requests_fk" FOREIGN KEY ("visit_requests_id") REFERENCES "public"."visit_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_volunteer_requests_fk" FOREIGN KEY ("volunteer_requests_id") REFERENCES "public"."volunteer_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partnership_requests_fk" FOREIGN KEY ("partnership_requests_id") REFERENCES "public"."partnership_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_general_enquiries_fk" FOREIGN KEY ("general_enquiries_id") REFERENCES "public"."general_enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_history_fk" FOREIGN KEY ("case_history_id") REFERENCES "public"."case_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workflow_outbox_fk" FOREIGN KEY ("workflow_outbox_id") REFERENCES "public"."workflow_outbox"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workflow_rate_buckets_fk" FOREIGN KEY ("workflow_rate_buckets_id") REFERENCES "public"."workflow_rate_buckets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_giving_policy_fk" FOREIGN KEY ("giving_policy_id") REFERENCES "public"."giving_policy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_navigation" ADD CONSTRAINT "website_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_navigation" ADD CONSTRAINT "_website_v_version_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "workflow_policy_visit_blackouts" ADD CONSTRAINT "workflow_policy_visit_blackouts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."workflow_policy"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "pages_sections_items_order_idx" ON "pages_sections_items" USING btree ("_order");
  CREATE INDEX "pages_sections_items_parent_id_idx" ON "pages_sections_items" USING btree ("_parent_id");
  CREATE INDEX "pages_sections_order_idx" ON "pages_sections" USING btree ("_order");
  CREATE INDEX "pages_sections_parent_id_idx" ON "pages_sections" USING btree ("_parent_id");
  CREATE INDEX "pages_sections_asset_idx" ON "pages_sections" USING btree ("asset_id");
  CREATE INDEX "pages_sections_video_asset_idx" ON "pages_sections" USING btree ("video_asset_id");
  CREATE UNIQUE INDEX "pages_path_idx" ON "pages" USING btree ("path");
  CREATE INDEX "pages_asset_idx" ON "pages" USING btree ("asset_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "_pages_v_version_sections_items_order_idx" ON "_pages_v_version_sections_items" USING btree ("_order");
  CREATE INDEX "_pages_v_version_sections_items_parent_id_idx" ON "_pages_v_version_sections_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_sections_order_idx" ON "_pages_v_version_sections" USING btree ("_order");
  CREATE INDEX "_pages_v_version_sections_parent_id_idx" ON "_pages_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_sections_asset_idx" ON "_pages_v_version_sections" USING btree ("asset_id");
  CREATE INDEX "_pages_v_version_sections_video_asset_idx" ON "_pages_v_version_sections" USING btree ("video_asset_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_path_idx" ON "_pages_v" USING btree ("version_path");
  CREATE INDEX "_pages_v_version_version_asset_idx" ON "_pages_v" USING btree ("version_asset_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE UNIQUE INDEX "site_releases_revision_idx" ON "site_releases" USING btree ("revision");
  CREATE INDEX "site_releases_updated_at_idx" ON "site_releases" USING btree ("updated_at");
  CREATE INDEX "site_releases_created_at_idx" ON "site_releases" USING btree ("created_at");
  CREATE UNIQUE INDEX "cms_audit_revision_key_idx" ON "cms_audit" USING btree ("revision_key");
  CREATE INDEX "cms_audit_updated_at_idx" ON "cms_audit" USING btree ("updated_at");
  CREATE INDEX "cms_audit_created_at_idx" ON "cms_audit" USING btree ("created_at");
  CREATE UNIQUE INDEX "admission_requests_reference_idx" ON "admission_requests" USING btree ("reference");
  CREATE INDEX "admission_requests_assigned_to_idx" ON "admission_requests" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "admission_requests_idempotency_hash_idx" ON "admission_requests" USING btree ("idempotency_hash");
  CREATE INDEX "admission_requests_updated_at_idx" ON "admission_requests" USING btree ("updated_at");
  CREATE INDEX "admission_requests_created_at_idx" ON "admission_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "visit_requests_reference_idx" ON "visit_requests" USING btree ("reference");
  CREATE INDEX "visit_requests_assigned_to_idx" ON "visit_requests" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "visit_requests_idempotency_hash_idx" ON "visit_requests" USING btree ("idempotency_hash");
  CREATE INDEX "visit_requests_updated_at_idx" ON "visit_requests" USING btree ("updated_at");
  CREATE INDEX "visit_requests_created_at_idx" ON "visit_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "volunteer_requests_reference_idx" ON "volunteer_requests" USING btree ("reference");
  CREATE INDEX "volunteer_requests_assigned_to_idx" ON "volunteer_requests" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "volunteer_requests_idempotency_hash_idx" ON "volunteer_requests" USING btree ("idempotency_hash");
  CREATE INDEX "volunteer_requests_updated_at_idx" ON "volunteer_requests" USING btree ("updated_at");
  CREATE INDEX "volunteer_requests_created_at_idx" ON "volunteer_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "partnership_requests_reference_idx" ON "partnership_requests" USING btree ("reference");
  CREATE INDEX "partnership_requests_assigned_to_idx" ON "partnership_requests" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "partnership_requests_idempotency_hash_idx" ON "partnership_requests" USING btree ("idempotency_hash");
  CREATE INDEX "partnership_requests_updated_at_idx" ON "partnership_requests" USING btree ("updated_at");
  CREATE INDEX "partnership_requests_created_at_idx" ON "partnership_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "general_enquiries_reference_idx" ON "general_enquiries" USING btree ("reference");
  CREATE INDEX "general_enquiries_assigned_to_idx" ON "general_enquiries" USING btree ("assigned_to_id");
  CREATE UNIQUE INDEX "general_enquiries_idempotency_hash_idx" ON "general_enquiries" USING btree ("idempotency_hash");
  CREATE INDEX "general_enquiries_updated_at_idx" ON "general_enquiries" USING btree ("updated_at");
  CREATE INDEX "general_enquiries_created_at_idx" ON "general_enquiries" USING btree ("created_at");
  CREATE INDEX "case_history_reference_idx" ON "case_history" USING btree ("reference");
  CREATE UNIQUE INDEX "case_history_event_key_idx" ON "case_history" USING btree ("event_key");
  CREATE INDEX "case_history_updated_at_idx" ON "case_history" USING btree ("updated_at");
  CREATE INDEX "case_history_created_at_idx" ON "case_history" USING btree ("created_at");
  CREATE INDEX "workflow_outbox_reference_idx" ON "workflow_outbox" USING btree ("reference");
  CREATE UNIQUE INDEX "workflow_outbox_dedup_key_idx" ON "workflow_outbox" USING btree ("dedup_key");
  CREATE INDEX "workflow_outbox_updated_at_idx" ON "workflow_outbox" USING btree ("updated_at");
  CREATE INDEX "workflow_outbox_created_at_idx" ON "workflow_outbox" USING btree ("created_at");
  CREATE UNIQUE INDEX "workflow_rate_buckets_bucket_idx" ON "workflow_rate_buckets" USING btree ("bucket");
  CREATE UNIQUE INDEX "giving_policy_scope_idx" ON "giving_policy" USING btree ("scope");
  CREATE INDEX "giving_policy_updated_at_idx" ON "giving_policy" USING btree ("updated_at");
  CREATE INDEX "giving_policy_created_at_idx" ON "giving_policy" USING btree ("created_at");
  CREATE INDEX "_giving_policy_v_parent_idx" ON "_giving_policy_v" USING btree ("parent_id");
  CREATE INDEX "_giving_policy_v_version_version_scope_idx" ON "_giving_policy_v" USING btree ("version_scope");
  CREATE INDEX "_giving_policy_v_version_version_updated_at_idx" ON "_giving_policy_v" USING btree ("version_updated_at");
  CREATE INDEX "_giving_policy_v_version_version_created_at_idx" ON "_giving_policy_v" USING btree ("version_created_at");
  CREATE INDEX "_giving_policy_v_created_at_idx" ON "_giving_policy_v" USING btree ("created_at");
  CREATE INDEX "_giving_policy_v_updated_at_idx" ON "_giving_policy_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_site_releases_id_idx" ON "payload_locked_documents_rels" USING btree ("site_releases_id");
  CREATE INDEX "payload_locked_documents_rels_cms_audit_id_idx" ON "payload_locked_documents_rels" USING btree ("cms_audit_id");
  CREATE INDEX "payload_locked_documents_rels_admission_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("admission_requests_id");
  CREATE INDEX "payload_locked_documents_rels_visit_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("visit_requests_id");
  CREATE INDEX "payload_locked_documents_rels_volunteer_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("volunteer_requests_id");
  CREATE INDEX "payload_locked_documents_rels_partnership_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("partnership_requests_id");
  CREATE INDEX "payload_locked_documents_rels_general_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("general_enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_case_history_id_idx" ON "payload_locked_documents_rels" USING btree ("case_history_id");
  CREATE INDEX "payload_locked_documents_rels_workflow_outbox_id_idx" ON "payload_locked_documents_rels" USING btree ("workflow_outbox_id");
  CREATE INDEX "payload_locked_documents_rels_workflow_rate_buckets_id_idx" ON "payload_locked_documents_rels" USING btree ("workflow_rate_buckets_id");
  CREATE INDEX "payload_locked_documents_rels_giving_policy_id_idx" ON "payload_locked_documents_rels" USING btree ("giving_policy_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "website_navigation_order_idx" ON "website_navigation" USING btree ("_order");
  CREATE INDEX "website_navigation_parent_id_idx" ON "website_navigation" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_navigation_order_idx" ON "_website_v_version_navigation" USING btree ("_order");
  CREATE INDEX "_website_v_version_navigation_parent_id_idx" ON "_website_v_version_navigation" USING btree ("_parent_id");
  CREATE INDEX "_website_v_created_at_idx" ON "_website_v" USING btree ("created_at");
  CREATE INDEX "_website_v_updated_at_idx" ON "_website_v" USING btree ("updated_at");
  CREATE INDEX "workflow_policy_visit_blackouts_order_idx" ON "workflow_policy_visit_blackouts" USING btree ("_order");
  CREATE INDEX "workflow_policy_visit_blackouts_parent_id_idx" ON "workflow_policy_visit_blackouts" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "pages_sections_items" CASCADE;
  DROP TABLE "pages_sections" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v_version_sections_items" CASCADE;
  DROP TABLE "_pages_v_version_sections" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "site_releases" CASCADE;
  DROP TABLE "cms_audit" CASCADE;
  DROP TABLE "admission_requests" CASCADE;
  DROP TABLE "visit_requests" CASCADE;
  DROP TABLE "volunteer_requests" CASCADE;
  DROP TABLE "partnership_requests" CASCADE;
  DROP TABLE "general_enquiries" CASCADE;
  DROP TABLE "case_history" CASCADE;
  DROP TABLE "workflow_outbox" CASCADE;
  DROP TABLE "workflow_rate_buckets" CASCADE;
  DROP TABLE "giving_policy" CASCADE;
  DROP TABLE "_giving_policy_v" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "website_navigation" CASCADE;
  DROP TABLE "website" CASCADE;
  DROP TABLE "_website_v_version_navigation" CASCADE;
  DROP TABLE "_website_v" CASCADE;
  DROP TABLE "workflow_policy_visit_blackouts" CASCADE;
  DROP TABLE "workflow_policy" CASCADE;
  DROP TABLE "workflow_reports" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_pages_sections_kind";
  DROP TYPE "public"."enum_pages_sections_image";
  DROP TYPE "public"."enum_pages_sections_variant";
  DROP TYPE "public"."enum_pages_sections_density";
  DROP TYPE "public"."enum_pages_sections_mobile_density";
  DROP TYPE "public"."enum_pages_sections_alignment";
  DROP TYPE "public"."enum_pages_sections_surface";
  DROP TYPE "public"."enum_pages_image";
  DROP TYPE "public"."enum__pages_v_version_sections_kind";
  DROP TYPE "public"."enum__pages_v_version_sections_image";
  DROP TYPE "public"."enum__pages_v_version_sections_variant";
  DROP TYPE "public"."enum__pages_v_version_sections_density";
  DROP TYPE "public"."enum__pages_v_version_sections_mobile_density";
  DROP TYPE "public"."enum__pages_v_version_sections_alignment";
  DROP TYPE "public"."enum__pages_v_version_sections_surface";
  DROP TYPE "public"."enum__pages_v_version_image";
  DROP TYPE "public"."enum_media_provenance";
  DROP TYPE "public"."enum_media_status";
  DROP TYPE "public"."enum_site_releases_action";
  DROP TYPE "public"."enum_admission_requests_status";
  DROP TYPE "public"."enum_admission_requests_mode_at_submit";
  DROP TYPE "public"."enum_visit_requests_status";
  DROP TYPE "public"."enum_visit_requests_mode_at_submit";
  DROP TYPE "public"."enum_volunteer_requests_status";
  DROP TYPE "public"."enum_volunteer_requests_mode_at_submit";
  DROP TYPE "public"."enum_partnership_requests_status";
  DROP TYPE "public"."enum_partnership_requests_mode_at_submit";
  DROP TYPE "public"."enum_general_enquiries_status";
  DROP TYPE "public"."enum_general_enquiries_mode_at_submit";
  DROP TYPE "public"."enum_workflow_outbox_status";
  DROP TYPE "public"."enum_website_logo";
  DROP TYPE "public"."enum_website_theme_palette";
  DROP TYPE "public"."enum_website_theme_font";
  DROP TYPE "public"."enum_website_theme_density";
  DROP TYPE "public"."enum_website_theme_motion";
  DROP TYPE "public"."enum__website_v_version_logo";
  DROP TYPE "public"."enum__website_v_version_theme_palette";
  DROP TYPE "public"."enum__website_v_version_theme_font";
  DROP TYPE "public"."enum__website_v_version_theme_density";
  DROP TYPE "public"."enum__website_v_version_theme_motion";
  DROP TYPE "public"."enum_workflow_policy_admission";
  DROP TYPE "public"."enum_workflow_policy_visit";
  DROP TYPE "public"."enum_workflow_policy_volunteer";
  DROP TYPE "public"."enum_workflow_policy_partnership";
  DROP TYPE "public"."enum_workflow_policy_enquiry";`)
}
