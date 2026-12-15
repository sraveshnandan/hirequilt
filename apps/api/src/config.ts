import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_HOST: z.string().default("0.0.0.0"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url().default("postgresql://hirequilt:hirequilt@localhost:5432/hirequilt"),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
});

export const config = envSchema.parse(process.env);
