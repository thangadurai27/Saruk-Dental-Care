import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function getServerSupabaseConfig() {
  const url =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  return { url, key };
}

export function isSupabaseServerConfigured(): boolean {
  const { url, key } = getServerSupabaseConfig();
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project-ref") &&
      !key.includes("your-")
  );
}

export async function createClient() {
  const { url, key } = getServerSupabaseConfig();

  if (!isSupabaseServerConfigured()) {
    const missing: string[] = [];
    if (!url || url.includes("your-project-ref")) {
      missing.push("SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL");
    }
    if (!key || key.includes("your-")) {
      missing.push(
        "SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY"
      );
    }
    throw new Error(
      `Supabase server environment variables are missing or invalid (${missing.join(", ")}). Configure .env.local and restart the server.`
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where setting cookies is ignored.
        }
      },
    },
  });
}

export const getAuthenticatedAdmin = cache(async () => {
  if (!isSupabaseServerConfigured()) {
    return {
      user: null,
      isAdmin: false,
      error:
        "Supabase environment variables are missing. Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, isAdmin: false, error: "Unauthorized" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError &&
    (profileError.code === "PGRST205" || profileError.code === "42P01")
  ) {
    return {
      user,
      isAdmin: false,
      error: "Database schema is not initialized yet (missing public.profiles).",
    };
  }

  if (profileError || !profile || profile.role !== "admin") {
    return { user, isAdmin: false, error: "Forbidden: Admin role required" };
  }

  return { user, profile, isAdmin: true, error: null };
});
