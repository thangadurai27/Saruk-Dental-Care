import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Fluid full-viewport responsive container:
 * - Uses full available screen width across 360px phones up to 1920px+ monitors
 * - Balanced clamp() edge padding so there are no giant empty side strips
 */
export function Container({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1920px] px-[clamp(1rem,3vw,4rem)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Unified fluid vertical section spacing across mobile, tablet, laptop, and widescreen.
 */
export function Section({
  variant = "white",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  variant?: "white" | "tint";
}) {
  return (
    <section
      className={cn(
        "w-full py-[clamp(2.5rem,4.5vw,4.5rem)]",
        variant === "tint"
          ? "border-y border-[#DCEAE8] bg-[#F3FAF9]"
          : "bg-white",
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}

/**
 * Consistent editorial section header aligned cleanly to the container left boundary.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-7 md:mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end",
        className
      )}
    >
      <div className="max-w-3xl space-y-2">
        {eyebrow && (
          <p className="text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-[clamp(1.65rem,2.4vw,2.25rem)] font-bold leading-[1.18] tracking-tight text-[#123247]">
          {title}
        </h2>
        {description && (
          <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
