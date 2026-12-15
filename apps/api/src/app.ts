import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import Fastify from "fastify";
import { config } from "./config.js";
import { registerHealthRoute } from "./routes/health.js";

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

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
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
