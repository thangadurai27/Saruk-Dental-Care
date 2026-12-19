"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-[13px] font-medium text-white transition-colors hover:border-[#5EEAD4]/50 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] cursor-pointer"
      aria-label="Back to top"
    >
      <ArrowUp className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
      <span>Back to Top</span>
    </button>
  );
}
