import type { FastifyRequest } from "fastify";
import { config } from "../config.js";

const ownerPattern = /^[a-zA-Z0-9._-]{8,128}$/;

/**
 * Temporary local-development identity. Production requests must use a real
 * authenticated session before candidate data endpoints are enabled.
 */
export function getOwnerKey(request: FastifyRequest): string | null {
  if (!config.ALLOW_DEV_IDENTITY) return null;

  const value = request.headers["x-hirequilt-owner"];
  return typeof value === "string" && ownerPattern.test(value) ? value : null;
}
