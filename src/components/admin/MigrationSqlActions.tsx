"use client";

import * as React from "react";
import { Check, Copy, ChevronDown, ChevronUp } from "lucide-react";
import { SecondaryButton } from "@/components/admin/ui";

export function MigrationSqlActions({ sql }: { sql: string }) {
  const [copied, setCopied] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      globalThis.setTimeout(() => setCopied(false), 2500);
    } catch {
      setExpanded(true);
    }
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton
          size="sm"
          onClick={() => void handleCopy()}
          className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>SQL Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Migration SQL</span>
            </>
          )}
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
          className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide SQL</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview SQL</span>
            </>
          )}
        </SecondaryButton>
      </div>

      {expanded && (
        <pre className="max-h-72 overflow-auto rounded-lg border border-amber-200 bg-slate-950 p-3.5 text-[11px] leading-relaxed text-slate-100">
          <code>{sql}</code>
        </pre>
      )}
    </div>
  );
}
