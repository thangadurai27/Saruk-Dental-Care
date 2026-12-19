"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Lock, ShieldAlert } from "lucide-react";
import { useForm } from "react-hook-form";
import { ADMIN_INPUT_CLASS, FormField, PrimaryButton } from "@/components/admin/ui";
import { SarukLogoMark } from "@/components/brand/SarukLogo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { adminLoginSchema } from "@/lib/validations/schemas";
import type { z } from "zod";

type LoginInput = z.infer<typeof adminLoginSchema>;

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const [authError, setAuthError] = React.useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(adminLoginSchema),
  });

  async function onSubmit(values: LoginInput) {
    setAuthError(null);
    if (!configured) {
      setAuthError(
        "Supabase environment variables are not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
      );
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error || !data.user) {
        const rawMessage = error?.message || "Authentication failed.";
        const msg = rawMessage.toLowerCase();
        const code = (error as { code?: string; status?: number } | null)?.code;
        const status = (error as { status?: number } | null)?.status;

        if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
          setAuthError(
            `${rawMessage}. Confirm the user in Supabase Authentication -> Users before signing in.`
          );
        } else if (status === 429 || code === "over_request_rate_limit") {
          setAuthError(
            `${rawMessage}. Please wait a minute before trying again.`
          );
        } else if (
          code === "invalid_credentials" ||
          msg.includes("invalid login credentials")
        ) {
          setAuthError(
            `${rawMessage} (HTTP ${status ?? 400}). Verify this user exists in Supabase Authentication -> Users and that the password is correct.`
          );
        } else {
          setAuthError(
            status ? `${rawMessage} (HTTP ${status})` : rawMessage
          );
        }
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        await supabase.auth.signOut();
        if (
          profileError.code === "PGRST205" ||
          profileError.code === "42P01" ||
          profileError.message?.toLowerCase().includes("schema cache")
        ) {
          setAuthError(
            "Database tables are not initialized yet. Run supabase/migrations/001_initial_schema.sql in Supabase SQL Editor."
          );
        } else {
          setAuthError("Unable to verify administrator profile. Check Supabase RLS policies.");
        }
        return;
      }

      if (!profile || profile.role !== "admin") {
        await supabase.auth.signOut();
        setAuthError(
          "Access denied. This account does not have role = 'admin' in public.profiles."
        );
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setAuthError("Unable to sign in right now. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FA] px-4 py-12">
      <div className="w-full max-w-[420px] space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <SarukLogoMark variant="badge" className="h-14 w-14 shadow-sm" />
          <div>
            <h1 className="text-[24px] font-semibold leading-tight tracking-tight text-[#193442]">
              Saruk Dental Care
            </h1>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0D9488]">
              Healthy Smile • Better Life
            </p>
            <p className="mt-2 text-[13px] text-[#64748B]">
              Sign in to the Admin Portal with your authorized account.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(25,52,66,0.04)] sm:p-7">
          {(!configured || reason === "setup") && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[12px] text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <p>
                Supabase Auth is not connected yet. Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and promote your user to <code>role = &apos;admin&apos;</code> in <code>public.profiles</code>.
              </p>
            </div>
          )}

          {reason === "db_uninitialized" && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[12px] font-medium text-amber-900">
              Database tables are not initialized yet. Run <code>supabase/migrations/001_initial_schema.sql</code> in Supabase SQL Editor and promote your admin user in <code>public.profiles</code>.
            </div>
          )}

          {reason === "unauthorized" && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-[12px] font-medium text-[#DC2626]">
              Admin authorization is required to access the clinic dashboard.
            </div>
          )}

          {authError && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-[13px] font-medium text-[#DC2626]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <FormField
              htmlFor="admin-email"
              label="Email Address"
              required
              helperText="Use the email address registered in Supabase Authentication → Users."
              error={errors.email?.message}
            >
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
                placeholder="admin@sarukdentalcare.in"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>

            <FormField
              htmlFor="admin-password"
              label="Password"
              required
              error={errors.password?.message}
            >
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
                placeholder="••••••••"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>

            <PrimaryButton type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </PrimaryButton>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#075B6B] transition-colors hover:text-[#0D9488]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Saruk Dental Care Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#F7F9FA]" />}>
      <LoginFormInner />
    </React.Suspense>
  );
}
