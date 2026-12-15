import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const candidateProfiles = pgTable("candidate_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull(),
  displayName: text("display_name"),
  experienceLevel: text("experience_level"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const serviceMetadata = pgTable("service_metadata", {
  id: integer("id").primaryKey().default(1),
  service: text("service").notNull(),
  schemaVersion: integer("schema_version").notNull().default(1),
});
