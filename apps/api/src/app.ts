import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import Fastify from "fastify";
import { z } from "zod";
import { config } from "./config.js";
import { registerHealthRoute } from "./routes/health.js";
import { registerProfileRoutes } from "./routes/profile.js";
import { registerResumeRoutes } from "./routes/resumes.js";

export function createApp() {
  const app = Fastify({
    logger: config.NODE_ENV !== "test",
    requestIdHeader: "x-request-id",
    trustProxy: true,
  });

  app.register(helmet);
  app.register(cors, {
    origin: config.WEB_ORIGIN,
    credentials: true,
  });
  app.register(registerHealthRoute, { prefix: "/v1" });
  app.register(registerProfileRoutes, { prefix: "/v1" });
  app.register(registerResumeRoutes, { prefix: "/v1" });

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
    if (error instanceof z.ZodError) {
      return reply.code(400).send({
        error: "validation_error",
        message: "The request contains invalid data.",
        issues: error.issues,
      });
    }
    const statusCode = typeof error === "object" && error !== null && "statusCode" in error && typeof error.statusCode === "number"
      ? error.statusCode
      : 500;
    const message = error instanceof Error ? error.message : "Unexpected error";

    return reply.code(statusCode).send({
      error: "internal_server_error",
      message: config.NODE_ENV === "production" ? "Something went wrong." : message,
    });
  });

  return app;
}
