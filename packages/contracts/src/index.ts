import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("hirequilt-api"),
  version: z.string(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
