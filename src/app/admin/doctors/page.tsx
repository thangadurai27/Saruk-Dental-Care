import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { DoctorsManager } from "@/components/admin/DoctorsManager";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { Doctor } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDoctorsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Doctors"
      description="Manage doctor profiles, qualifications and display order."
    >
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800"
        >
          <p className="font-bold">Unable to load doctors</p>
          <p className="mt-0.5 text-red-700">
            Supabase returned {error.code || "DB_ERROR"}: {error.message}
          </p>
        </div>
      ) : (
        <DoctorsManager initialDoctors={(data || []) as Doctor[]} />
      )}
    </AdminShell>
  );
}
