import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { getClinicSettings } from "@/lib/data";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const settings = await getClinicSettings();

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Settings"
      description="Manage clinic information, opening hours, website content, and media."
    >
      <SettingsManager initialSettings={settings} />
    </AdminShell>
  );
}
