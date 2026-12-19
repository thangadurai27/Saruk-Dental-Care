"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { PrimaryButton } from "@/components/admin/ui";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[AdminError]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FA] px-4 py-12">
      <div className="w-full max-w-md space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC2626]/10 text-[#DC2626]">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-[20px] font-semibold text-[#193442]">
            Unable to load admin view
          </h1>
          <p className="text-[14px] text-[#64748B]">
            Check your network connection or Supabase configuration and try again.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <PrimaryButton onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </PrimaryButton>
          <Link
            href="/admin/login"
            className="inline-flex h-10 items-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-[14px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B]"
          >
            Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
