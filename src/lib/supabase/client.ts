import { createBrowserClient } from "@supabase/ssr";

function getBrowserSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getBrowserSupabaseConfig();
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project-ref") &&
      !key.includes("your-")
  );
}

export function createClient() {
  const { url, key } = getBrowserSupabaseConfig();

  if (!isSupabaseConfigured()) {
    const missing: string[] = [];
    if (!url || url.includes("your-project-ref")) {
      missing.push("NEXT_PUBLIC_SUPABASE_URL");
    }
    if (!key || key.includes("your-")) {
      missing.push(
        "NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)"
      );
    }
    throw new Error(
      `Supabase browser configuration is missing or invalid (${missing.join(", ")}). Update .env.local and restart the dev server.`
    );
  }

  return createBrowserClient(url, key);
}
