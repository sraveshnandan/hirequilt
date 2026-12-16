import type { FastifyInstance } from "fastify";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getOwnerKey } from "../auth/owner.js";
import { config } from "../config.js";
import { db } from "../db/client.js";
import { candidateProfiles, resumeDocuments } from "../db/schema.js";

const profileInputSchema = z.object({
  email: z.string().email().max(320),
  displayName: z.string().trim().max(120).nullable().optional(),
  headline: z.string().trim().max(180).nullable().optional(),
  summary: z.string().trim().max(2000).nullable().optional(),
  experienceLevel: z.string().trim().max(80).nullable().optional(),
  targetRoles: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  targetLocations: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  remotePreference: z.string().trim().max(40).nullable().optional(),
  workAuthorization: z.string().trim().max(160).nullable().optional(),
  salaryFloor: z.number().int().nonnegative().max(10_000_000).nullable().optional(),
});

function unauthorized(reply: { code: (statusCode: number) => { send: (payload: unknown) => unknown } }) {
  return reply.code(401).send({ error: "authentication_required", message: "Sign in before accessing candidate data." });
}

function toPublicProfile(profile: typeof candidateProfiles.$inferSelect) {
  const { ownerKey, ...publicProfile } = profile;
  void ownerKey;
  return publicProfile;
}

export async function registerProfileRoutes(app: FastifyInstance): Promise<void> {
  app.get("/profile", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const [profile] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.ownerKey, ownerKey)).limit(1);
    return reply.send({ profile: profile ? toPublicProfile(profile) : null });
  });

  app.put("/profile", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const input = profileInputSchema.parse(request.body);
    const [profile] = await db.insert(candidateProfiles).values({
      ownerKey,
      email: input.email,
      displayName: input.displayName ?? null,
      headline: input.headline ?? null,
      summary: input.summary ?? null,
      experienceLevel: input.experienceLevel ?? null,
      targetRoles: input.targetRoles,
      targetLocations: input.targetLocations,
      remotePreference: input.remotePreference ?? null,
      workAuthorization: input.workAuthorization ?? null,
      salaryFloor: input.salaryFloor ?? null,
    }).onConflictDoUpdate({
      target: candidateProfiles.ownerKey,
      set: {
        email: input.email,
        displayName: input.displayName ?? null,
        headline: input.headline ?? null,
        summary: input.summary ?? null,
        experienceLevel: input.experienceLevel ?? null,
        targetRoles: input.targetRoles,
        targetLocations: input.targetLocations,
        remotePreference: input.remotePreference ?? null,
        workAuthorization: input.workAuthorization ?? null,
        salaryFloor: input.salaryFloor ?? null,
        updatedAt: new Date(),
      },
    }).returning();

    return reply.code(200).send({ profile: profile ? toPublicProfile(profile) : null });
  });

  app.get("/profile/export", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const [profile] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.ownerKey, ownerKey)).limit(1);
    if (!profile) return reply.code(404).send({ error: "profile_not_found" });

    const resumes = await db.select({
      id: resumeDocuments.id,
      fileName: resumeDocuments.fileName,
      mimeType: resumeDocuments.mimeType,
      byteSize: resumeDocuments.byteSize,
      checksum: resumeDocuments.checksum,
      parseStatus: resumeDocuments.parseStatus,
      extractedEvidence: resumeDocuments.extractedEvidence,
      createdAt: resumeDocuments.createdAt,
    }).from(resumeDocuments).where(and(
      eq(resumeDocuments.ownerKey, ownerKey),
      eq(resumeDocuments.profileId, profile.id),
    ));

    return reply.header("content-disposition", "attachment; filename=hirequilt-profile-export.json")
      .type("application/json")
      .send({ exportedAt: new Date().toISOString(), profile: toPublicProfile(profile), resumes });
  });

  app.delete("/profile", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const files = await db.select({ storageKey: resumeDocuments.storageKey })
      .from(resumeDocuments)
      .where(eq(resumeDocuments.ownerKey, ownerKey));
    await Promise.all(files.map(({ storageKey }) => unlink(join(resolve(config.RESUME_STORAGE_DIR), storageKey)).catch(() => undefined)));
    await db.delete(candidateProfiles).where(eq(candidateProfiles.ownerKey, ownerKey));
    return reply.code(204).send();
  });
}
import { join, resolve } from "node:path";
import { unlink } from "node:fs/promises";
