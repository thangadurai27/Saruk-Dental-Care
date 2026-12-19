import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { BlogManager } from "@/components/admin/BlogManager";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { BlogPost } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Blog"
      description="Create, edit, and publish oral health articles and SEO metadata."
    >
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800"
        >
          <p className="font-bold">Unable to load blog articles</p>
          <p className="mt-0.5 text-red-700">
            Supabase returned {error.code || "DB_ERROR"}: {error.message}
          </p>
        </div>
      ) : (
        <BlogManager initialPosts={(data || []) as BlogPost[]} />
      )}
    </AdminShell>
  );
}
