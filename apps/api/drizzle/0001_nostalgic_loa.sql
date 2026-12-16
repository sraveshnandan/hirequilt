CREATE TYPE "public"."resume_parse_status" AS ENUM('pending', 'complete', 'needs_review', 'failed');--> statement-breakpoint
CREATE TABLE "resume_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_key" text NOT NULL,
	"profile_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"byte_size" integer NOT NULL,
	"checksum" text NOT NULL,
	"storage_key" text NOT NULL,
	"parse_status" "resume_parse_status" DEFAULT 'pending' NOT NULL,
	"extracted_evidence" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resume_documents_storage_key_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "owner_key" text NOT NULL;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "headline" text;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "summary" text;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "target_roles" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "target_locations" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "remote_preference" text;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "work_authorization" text;--> statement-breakpoint
ALTER TABLE "candidate_profiles" ADD COLUMN "salary_floor" integer;--> statement-breakpoint
ALTER TABLE "resume_documents" ADD CONSTRAINT "resume_documents_profile_id_candidate_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."candidate_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resume_documents_owner_key_idx" ON "resume_documents" USING btree ("owner_key");--> statement-breakpoint
CREATE UNIQUE INDEX "candidate_profiles_owner_key_idx" ON "candidate_profiles" USING btree ("owner_key");