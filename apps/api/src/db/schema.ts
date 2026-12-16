import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const resumeParseStatus = pgEnum("resume_parse_status", [
  "pending",
  "complete",
  "needs_review",
  "failed",
]);

export const candidateProfiles = pgTable("candidate_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerKey: text("owner_key").notNull(),
  email: text("email").notNull(),
  displayName: text("display_name"),
  headline: text("headline"),
  summary: text("summary"),
  experienceLevel: text("experience_level"),
  targetRoles: jsonb("target_roles").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  targetLocations: jsonb("target_locations").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  remotePreference: text("remote_preference"),
  workAuthorization: text("work_authorization"),
  salaryFloor: integer("salary_floor"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("candidate_profiles_owner_key_idx").on(table.ownerKey)]);

export const resumeDocuments = pgTable("resume_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerKey: text("owner_key").notNull(),
  profileId: uuid("profile_id").notNull().references(() => candidateProfiles.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  byteSize: integer("byte_size").notNull(),
  checksum: text("checksum").notNull(),
  storageKey: text("storage_key").notNull().unique(),
  parseStatus: resumeParseStatus("parse_status").notNull().default("pending"),
  extractedEvidence: jsonb("extracted_evidence").$type<Record<string, unknown> | null>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("resume_documents_owner_key_idx").on(table.ownerKey)]);

export const serviceMetadata = pgTable("service_metadata", {
  id: integer("id").primaryKey().default(1),
  service: text("service").notNull(),
  schemaVersion: integer("schema_version").notNull().default(1),
});
