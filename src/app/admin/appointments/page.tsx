import Link from "next/link";
import { redirect } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AppointmentsManager } from "@/components/admin/AppointmentsManager";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { Appointment } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminAppointmentsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Appointments"
      description="Review and manage patient appointment enquiries."
    >
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-bold">Unable to load appointments</p>
            <p className="mt-0.5 text-red-700">
              Supabase returned {error.code || "DB_ERROR"}: {error.message}
            </p>
          </div>
          <Link
            href="/admin/appointments"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 text-[12px] font-semibold text-red-800 hover:bg-red-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Link>
        </div>
      ) : (
        <AppointmentsManager initialAppointments={(data || []) as Appointment[]} />
      )}
    </AdminShell>
  );
}
