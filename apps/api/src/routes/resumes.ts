import { createHash, randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import multipart from "@fastify/multipart";
import type { FastifyInstance } from "fastify";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getOwnerKey } from "../auth/owner.js";
import { config } from "../config.js";
import { db } from "../db/client.js";
import { candidateProfiles, resumeDocuments } from "../db/schema.js";

const allowedMimeTypes = new Map([
  ["application/pdf", ".pdf"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
]);
const maxResumeBytes = 5 * 1024 * 1024;

function hasExpectedSignature(mimeType: string, contents: Buffer): boolean {
  if (mimeType === "application/pdf") return contents.subarray(0, 5).toString("ascii") === "%PDF-";
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return contents.subarray(0, 4).toString("binary") === "PK\x03\x04";
  }
  return false;
}

function unauthorized(reply: { code: (statusCode: number) => { send: (payload: unknown) => unknown } }) {
  return reply.code(401).send({ error: "authentication_required", message: "Sign in before accessing candidate data." });
}

export async function registerResumeRoutes(app: FastifyInstance): Promise<void> {
  await app.register(multipart, {
    limits: { files: 1, fileSize: maxResumeBytes },
  });

  app.get("/resumes", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const resumes = await db.select({
      id: resumeDocuments.id,
      fileName: resumeDocuments.fileName,
      mimeType: resumeDocuments.mimeType,
      byteSize: resumeDocuments.byteSize,
      checksum: resumeDocuments.checksum,
      parseStatus: resumeDocuments.parseStatus,
      createdAt: resumeDocuments.createdAt,
    }).from(resumeDocuments).where(eq(resumeDocuments.ownerKey, ownerKey));

    return reply.send({ resumes });
  });

  app.post("/resumes", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const [profile] = await db.select({ id: candidateProfiles.id })
      .from(candidateProfiles)
      .where(eq(candidateProfiles.ownerKey, ownerKey))
      .limit(1);
    if (!profile) return reply.code(409).send({ error: "profile_required", message: "Create a candidate profile before uploading a resume." });

    const part = await request.file();
    if (!part) return reply.code(400).send({ error: "file_required", message: "Attach a PDF or DOCX resume." });

    const extension = allowedMimeTypes.get(part.mimetype);
    if (!extension) return reply.code(415).send({ error: "unsupported_file_type", message: "Only PDF and DOCX resumes are supported." });

    const contents = await part.toBuffer();
    if (part.file.truncated || contents.byteLength > maxResumeBytes) {
      return reply.code(413).send({ error: "file_too_large", message: "Resume files must be 5 MB or smaller." });
    }
    if (contents.byteLength === 0 || !hasExpectedSignature(part.mimetype, contents)) {
      return reply.code(415).send({ error: "invalid_file_signature", message: "The file contents do not match the selected document type." });
    }

    const id = randomUUID();
    const storageKey = `${id}${extension}`;
    const storageRoot = resolve(config.RESUME_STORAGE_DIR);
    await mkdir(storageRoot, { recursive: true });
    await writeFile(join(storageRoot, storageKey), contents, { flag: "wx", mode: 0o600 });

    try {
      const [resume] = await db.insert(resumeDocuments).values({
        id,
        ownerKey,
        profileId: profile.id,
        fileName: part.filename.slice(0, 255),
        mimeType: part.mimetype,
        byteSize: contents.byteLength,
        checksum: createHash("sha256").update(contents).digest("hex"),
        storageKey,
      }).returning({
        id: resumeDocuments.id,
        fileName: resumeDocuments.fileName,
        mimeType: resumeDocuments.mimeType,
        byteSize: resumeDocuments.byteSize,
        checksum: resumeDocuments.checksum,
        parseStatus: resumeDocuments.parseStatus,
        createdAt: resumeDocuments.createdAt,
      });

      return reply.code(201).send({ resume });
    } catch (error) {
      await unlink(join(storageRoot, storageKey)).catch(() => undefined);
      throw error;
    }
  });

  app.delete("/resumes/:id", async (request, reply) => {
    const ownerKey = getOwnerKey(request);
    if (!ownerKey) return unauthorized(reply);

    const params = z.object({ id: z.string().uuid() }).safeParse(request.params);
    if (!params.success) return reply.code(400).send({ error: "invalid_resume_id" });

    const [resume] = await db.select({ id: resumeDocuments.id, storageKey: resumeDocuments.storageKey })
      .from(resumeDocuments)
      .where(and(eq(resumeDocuments.id, params.data.id), eq(resumeDocuments.ownerKey, ownerKey)))
      .limit(1);
    if (!resume) return reply.code(404).send({ error: "resume_not_found" });

    await unlink(join(resolve(config.RESUME_STORAGE_DIR), resume.storageKey)).catch(() => undefined);
    await db.delete(resumeDocuments).where(eq(resumeDocuments.id, resume.id));
    return reply.code(204).send();
  });
}
