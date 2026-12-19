import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Database, ExternalLink, RotateCcw } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { MigrationSqlActions } from "@/components/admin/MigrationSqlActions";
import { ReviewsManager } from "@/components/admin/ReviewsManager";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { PatientReview } from "@/types/database";

export const dynamic = "force-dynamic";

function readMigrationSql(): string {
  try {
    return fs.readFileSync(
      path.join(process.cwd(), "supabase", "migrations", "005_patient_reviews.sql"),
      "utf8"
    );
  } catch {
    return "-- Open supabase/migrations/005_patient_reviews.sql in your repository and paste its contents into the Supabase SQL Editor.";
  }
}

function getSqlEditorUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const match = url.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co/i);
  if (!match) return null;
  return `https://supabase.com/dashboard/project/${match[1]}/sql/new`;
}

export default async function AdminReviewsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) redirect("/admin/login");

  const supabase = await createClient();
  let { data, error } = await supabase
    .from("patient_reviews")
    .select(
      "id, display_name, rating, review_text, consent_to_publish, status, source, is_featured, is_demo, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  // Graceful fallback if migration 008 (source column) has not been run yet
  if (
    error &&
    (error.code === "PGRST204" ||
      error.code === "42703" ||
      (error.message || "").toLowerCase().includes("source"))
  ) {
    const fallback = await supabase
      .from("patient_reviews")
      .select(
        "id, display_name, rating, review_text, consent_to_publish, status, is_featured, is_demo, created_at, updated_at"
      )
      .order("created_at", { ascending: false });
    data = (fallback.data || []).map((row) => ({
      ...row,
      source: "patient_submitted" as const,
    }));
    error = fallback.error;
  }

  const isMissingTable =
    error && (error.code === "PGRST205" || error.code === "42P01");
  const migrationSql = isMissingTable ? readMigrationSql() : "";
  const sqlEditorUrl = isMissingTable ? getSqlEditorUrl() : null;

  return (
    <AdminShell
      userEmail={auth.user?.email}
      title="Patient Reviews"
      description="Moderate website-submitted patient feedback and choose up to 5 featured reviews."
    >
      {isMissingTable ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-[13px] text-amber-900"
        >
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex min-w-0 items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold">Database Migration Required</p>
                <p className="mt-1 leading-relaxed text-amber-800">
                  The{" "}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[12px]">
                    public.patient_reviews
                  </code>{" "}
                  table has not been created yet on your Supabase database. Click{" "}
                  <strong>Copy Migration SQL</strong> below, paste it into your Supabase SQL
                  Editor, click <strong>Run</strong>, and then click <strong>Retry</strong>.
                </p>
                <p className="mt-1.5 text-[12px] text-amber-800/90">
                  Optional: run{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                    supabase/migrations/006_patient_reviews_demo_seed.sql
                  </code>{" "}
                  afterward if you want 5 clearly labeled DEMO rows for testing.
                </p>
                <MigrationSqlActions sql={migrationSql} />
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {sqlEditorUrl && (
                <a
                  href={sqlEditorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-amber-700 px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-amber-800"
                >
                  <span>Open SQL Editor</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <Link
                href="/admin/reviews"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 text-[12px] font-semibold text-amber-900 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </Link>
            </div>
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5 text-[13px] text-red-800 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-bold">Unable to load patient reviews</p>
            <p className="mt-0.5 text-red-700">
              Supabase returned {error.code || "DB_ERROR"}: {error.message}
            </p>
          </div>
          <Link
            href="/admin/reviews"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 text-[12px] font-semibold text-red-800 hover:bg-red-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Link>
        </div>
      ) : (
        <ReviewsManager initialReviews={(data || []) as PatientReview[]} />
      )}
    </AdminShell>
  );
}
