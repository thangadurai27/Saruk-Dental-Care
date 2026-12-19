"use client";

import * as React from "react";
import Image from "next/image";
import { DEFAULT_SERVICE_FALLBACK_IMAGE } from "@/config/clinic";
import { cn } from "@/lib/utils";

export interface ServiceImageProps {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  containerClassName?: string;
}

/**
 * Shared 4:3 service image component with graceful fallback if a URL fails to load.
 * Matches the admin crop preset (4:3) so saved crops render identically everywhere.
 */
export function ServiceImage({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px",
  priority = false,
  className,
  containerClassName,
}: ServiceImageProps) {
  const resolvedSrc = src?.trim() || DEFAULT_SERVICE_FALLBACK_IMAGE;
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const effectiveSrc = failedSrc === resolvedSrc ? DEFAULT_SERVICE_FALLBACK_IMAGE : resolvedSrc;

  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden bg-[#EAF7F5]",
        containerClassName
      )}
    >
      <Image
        src={effectiveSrc}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-cover object-center", className)}
        onError={() => {
          if (effectiveSrc !== DEFAULT_SERVICE_FALLBACK_IMAGE) {
            setFailedSrc(resolvedSrc);
          }
        }}
      />
    </div>
  );
}
