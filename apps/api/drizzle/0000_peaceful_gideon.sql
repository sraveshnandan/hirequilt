CREATE TABLE "candidate_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"experience_level" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_metadata" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"service" text NOT NULL,
	"schema_version" integer DEFAULT 1 NOT NULL
);
