import { createClient } from "@supabase/supabase-js";

function getPublicConfig() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY;
  return { url, key };
}

export function isSupabasePublicConfigured(): boolean {
  const { url, key } = getPublicConfig();
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project-ref") &&
      !key.includes("your-")
  );
}

/**
 * Cookie-free public Supabase client using ONLY the public anon/publishable key.
 * Safe for Next.js unstable_cache / ISR public reads governed by RLS.
 * Never uses the service role key.
 */
export function createPublicClient() {
  const { url, key } = getPublicConfig();
  if (!url || !key) {
    throw new Error("Supabase public URL or key is not configured.");
  }
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
