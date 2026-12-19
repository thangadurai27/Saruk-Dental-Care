import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { GalleryItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gallery")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Gallery"
      description="Upload, crop, organize, and publish clinic photographs."
    >
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800"
        >
          <p className="font-bold">Unable to load gallery</p>
          <p className="mt-0.5 text-red-700">
            Supabase returned {error.code || "DB_ERROR"}: {error.message}
          </p>
        </div>
      ) : (
        <GalleryManager initialItems={(data || []) as GalleryItem[]} />
      )}
    </AdminShell>
  );
}
