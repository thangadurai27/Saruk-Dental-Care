import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { hasExtendedServiceColumns, normalizeService } from "@/lib/services";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  const rows = data || [];
  const schemaReady = hasExtendedServiceColumns(rows);
  const normalized = rows.map((row) => normalizeService(row as Record<string, unknown>));
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const projectRef = supabaseUrl.match(/https?:\/\/([^.]+)\.supabase\.co/i)?.[1] || "";
  const sqlEditorUrl = projectRef
    ? `https://supabase.com/dashboard/project/${projectRef}/sql/new`
    : undefined;

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Services"
      description="Manage dental services, availability status, images and display ordering."
    >
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800"
        >
          <p className="font-bold">Unable to load services</p>
          <p className="mt-0.5 text-red-700">
            Supabase returned {error.code || "DB_ERROR"}: {error.message}
          </p>
        </div>
      ) : (
        <ServicesManager
          initialServices={normalized}
          schemaReady={schemaReady}
          sqlEditorUrl={sqlEditorUrl}
        />
      )}
    </AdminShell>
  );
}
