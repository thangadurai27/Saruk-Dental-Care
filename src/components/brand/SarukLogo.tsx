import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Original Saruk Dental Care brand mark:
 * sculpted tooth silhouette with integrated smiling care ribbon & radiance spark.
 *
 * Variants:
 * - "light": Deep navy tooth + teal care arc (for white / light backgrounds)
 * - "dark":  Crisp white tooth + teal/aqua care arc (for dark teal / navy backgrounds)
 * - "badge": Deep teal rounded-square badge containing white tooth + aqua care arc (matches favicon)
 */
export function SarukLogoMark({
  variant = "badge",
  className = "h-10 w-10",
  ...props
}: React.SVGProps<SVGSVGElement> & {
  variant?: "light" | "dark" | "badge";
}) {
  const isBadge = variant === "badge";
  const isDark = variant === "dark";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      {isBadge && <rect width="64" height="64" rx="16" fill="#075B6B" />}
      {!isBadge && isDark && (
        <rect
          width="62"
          height="62"
          x="1"
          y="1"
          rx="15"
          fill="#FFFFFF"
          fillOpacity="0.1"
          stroke="#5EEAD4"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
      )}
      <path
        d="M21.8 15.5C16.6 15.5 13.5 20 14 25.8C14.5 31.6 17 35.8 18.6 42.2C19.6 46.2 21.1 50.5 23.9 50.5C26.5 50.5 27.6 45.6 29.2 41.4C30.1 39.1 31.1 37.8 32 37.8C32.9 37.8 33.9 39.1 34.8 41.4C36.4 45.6 37.5 50.5 40.1 50.5C42.9 50.5 44.4 46.2 45.4 42.2C47 35.8 49.5 31.6 50 25.8C50.5 20 47.4 15.5 42.2 15.5C38.6 15.5 35.8 17.4 32 17.4C28.2 17.4 25.4 15.5 21.8 15.5Z"
        fill={isBadge || isDark ? "#FFFFFF" : "#0C2D48"}
      />
      <path
        d="M19.5 27.5C23.1 33.4 27.5 35.8 32 35.8C37.2 35.8 42.2 32.6 46.2 25.6C44.5 30.8 39.2 38.2 31.6 38.2C25.6 38.2 21.6 34.1 19.5 27.5Z"
        fill="#0D9488"
      />
      <path
        d="M21.2 20.8C18.8 21.8 17.8 24.2 18.2 27.2"
        stroke={isBadge || isDark ? "#5EEAD4" : "#E8F7F5"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M46.5 10.5L47.8 14.1L51.4 15.4L47.8 16.7L46.5 20.3L45.2 16.7L41.6 15.4L45.2 14.1L46.5 10.5Z"
        fill={isBadge || isDark ? "#5EEAD4" : "#0D9488"}
      />
    </svg>
  );
}

/**
 * Horizontal brand lockup combining the crisp vector symbol, clinic name, and tagline.
 */
export function SarukLogo({
  name = "Saruk Dental Care",
  tagline = "Healthy Smile • Better Life",
  tone = "light",
  markVariant,
  size = "default",
  showTagline = true,
  className,
}: {
  name?: string;
  tagline?: string;
  tone?: "light" | "dark";
  markVariant?: "light" | "dark" | "badge";
  size?: "sm" | "default" | "lg";
  showTagline?: boolean;
  className?: string;
}) {
  const isDark = tone === "dark";
  const resolvedVariant = markVariant ?? (isDark ? "dark" : "badge");

  const markSize =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
        ? "h-12 w-12"
        : "h-10 w-10";

  const titleClass =
    size === "sm"
      ? "text-[14px] font-semibold leading-tight tracking-tight"
      : size === "lg"
        ? "text-[22px] font-bold leading-tight tracking-tight"
        : "text-[18px] font-bold leading-tight tracking-tight";

  const taglineClass =
    size === "sm"
      ? "text-[10.5px] font-medium tracking-[0.06em]"
      : "text-[11px] font-semibold tracking-[0.09em]";

  return (
    <span className={cn("inline-flex min-w-0 items-center gap-3", className)}>
      <SarukLogoMark variant={resolvedVariant} className={markSize} />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block truncate",
            titleClass,
            isDark ? "text-white" : "text-[#0C2D48]"
          )}
        >
          {name}
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-0.5 block truncate uppercase",
              taglineClass,
              isDark ? "text-[#99F6E4]" : "text-[#0D9488]"
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
