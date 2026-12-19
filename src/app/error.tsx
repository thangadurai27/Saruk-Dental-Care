"use client";

import * as React from "react";
import Link from "next/link";
import { Phone, RotateCcw } from "lucide-react";
import { VERIFIED_CLINIC_INFO } from "@/config/clinic";
import { Button } from "@/components/ui/button";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[PublicError]", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#E6F4F1]/45 px-4 py-16">
      <div className="max-w-md space-y-4 rounded-xl border border-[#C5E3DC] bg-white p-8 text-center">
        <h1 className="font-serif text-2xl font-bold text-[#164E63]">
          Something went wrong
        </h1>
        <p className="text-sm text-[#4B5563]">
          This page could not be loaded right now. Try refreshing, or contact Saruk Dental Care directly.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try again</span>
          </Button>
          <a
            href={VERIFIED_CLINIC_INFO.phoneHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#0F766E] bg-white px-4 py-2 text-sm font-semibold text-[#0F766E] hover:bg-[#E6F4F1]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call {VERIFIED_CLINIC_INFO.phoneDisplay}</span>
          </a>
        </div>
        <div className="pt-2">
          <Link href="/" className="text-xs font-semibold text-[#0F766E] hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
