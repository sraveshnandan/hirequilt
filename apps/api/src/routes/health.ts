import type { FastifyInstance } from "fastify";
import { healthResponseSchema } from "@hirequilt/contracts";

export async function registerHealthRoute(app: FastifyInstance): Promise<void> {
  app.get("/health", async (_request, reply) => {
    const response = healthResponseSchema.parse({
      status: "ok",
      service: "hirequilt-api",
      version: "0.1.0",
    });

    return reply.code(200).send(response);
  });
}
