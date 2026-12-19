import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the Secret / Service Role key.
 * NEVER import this file in client components or expose SUPABASE_SECRET_KEY.
 */
export function createServiceRoleClient() {
  const url =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secretKey || secretKey.includes("your-")) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
