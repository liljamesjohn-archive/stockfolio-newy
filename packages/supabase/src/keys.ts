import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const keys = () =>
  createEnv({
    server: {
      SUPABASE_URL: z.string(),
      SUPABASE_PUBLISHABLE_KEY: z.string(),
    },
    experimental__runtimeEnv: {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    },
  });
