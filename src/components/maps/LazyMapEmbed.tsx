"use client";

import * as React from "react";
import { MapPin } from "lucide-react";

/**
 * Defers mounting the heavy Google Maps iframe until the container enters
 * (or nears) the viewport, or until the user clicks "Load Interactive Map".
 * Preserves fixed container height to guarantee zero Cumulative Layout Shift (CLS).
 */
export function LazyMapEmbed({
  src,
  title,
  className = "h-[240px] w-full",
}: {
  src: string;
  title: string;
  className?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = globalThis.setTimeout(() => setShouldLoad(true), 0);
      return () => globalThis.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-[#EAF7F5] ${className}`}>
      {shouldLoad ? (
        <iframe
          title={title}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#008F8F] shadow-xs">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-[13px] font-medium text-[#123247]">
            Interactive map loads as you scroll
          </p>
          <button
            type="button"
            onClick={() => setShouldLoad(true)}
            className="rounded-lg border border-[#008F8F] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#07566A] transition-colors hover:bg-[#008F8F] hover:text-white cursor-pointer"
          >
            Load Map Now
          </button>
        </div>
      )}
    </div>
  );
}
