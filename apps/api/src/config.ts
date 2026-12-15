import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_HOST: z.string().default("0.0.0.0"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url().default("postgresql://hirequilt:hirequilt@localhost:5432/hirequilt"),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  RESUME_STORAGE_DIR: z.string().min(1).default("./data/private/resumes"),
  ALLOW_DEV_IDENTITY: z.enum(["true", "false"]).default("true").transform((value) => value === "true"),
});

export const config = envSchema.parse(process.env);
