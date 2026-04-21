import { keys as supabase } from "@repo/supabase/keys";
import { createEnv } from "@t3-oss/env-nextjs";

export const env = createEnv({
  extends: [supabase()],
  server: {},
  client: {},
  experimental__runtimeEnv: {},
});
