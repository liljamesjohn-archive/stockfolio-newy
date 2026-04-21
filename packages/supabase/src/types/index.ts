import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database";

export type Client = SupabaseClient<Database>;

// biome-ignore lint/performance/noBarrelFile: Re-exporting types from './database' for centralized import convenience. Barrel files are preferred in this package for simpler imports.
export * from "./database";
