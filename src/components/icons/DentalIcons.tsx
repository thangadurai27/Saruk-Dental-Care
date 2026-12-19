import * as React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

/**
 * Custom Saruk Dental Care logo mark: sculpted tooth silhouette with integrated smiling care arc & radiance spark.
 */
export function DentalLogoIcon({ className = "h-8 w-8", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M21.8 15.5C16.6 15.5 13.5 20 14 25.8C14.5 31.6 17 35.8 18.6 42.2C19.6 46.2 21.1 50.5 23.9 50.5C26.5 50.5 27.6 45.6 29.2 41.4C30.1 39.1 31.1 37.8 32 37.8C32.9 37.8 33.9 39.1 34.8 41.4C36.4 45.6 37.5 50.5 40.1 50.5C42.9 50.5 44.4 46.2 45.4 42.2C47 35.8 49.5 31.6 50 25.8C50.5 20 47.4 15.5 42.2 15.5C38.6 15.5 35.8 17.4 32 17.4C28.2 17.4 25.4 15.5 21.8 15.5Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 27.8C23.6 33.2 27.7 35.5 32 35.5C36.3 35.5 40.4 33.2 43.5 27.8"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M46.5 10.5L47.8 14.1L51.4 15.4L47.8 16.7L46.5 20.3L45.2 16.7L41.6 15.4L45.2 14.1L46.5 10.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * General Dental Consultation: clean tooth with diagnostic check / mirror glint.
 */
export function ToothConsultationIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M10.5 5.5C7.4 5.5 5.2 8.1 5.5 11.6C5.8 15 7.3 17.6 8.2 21.4C9 24.8 9.8 27.5 11.6 27.5C13.1 27.5 13.9 24.2 14.7 21.8C15.2 20.4 15.6 19.9 16 19.9C16.4 19.9 16.8 20.4 17.3 21.8C18.1 24.2 18.9 27.5 20.4 27.5C22.2 27.5 23 24.8 23.8 21.4C24.7 17.6 26.2 15 26.5 11.6C26.8 8.1 24.6 5.5 21.5 5.5C19.5 5.5 17.8 6.6 16 6.6C14.2 6.6 12.5 5.5 10.5 5.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 12.5L15 15L19.8 10.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Root Canal Treatment: tooth showing internal root canal pathways.
 */
export function RootCanalIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M10.5 5.5C7.4 5.5 5.2 8.1 5.5 11.6C5.8 15 7.3 17.6 8.2 21.4C9 24.8 9.8 27.5 11.6 27.5C13.1 27.5 13.9 24.2 14.7 21.8C15.2 20.4 15.6 19.9 16 19.9C16.4 19.9 16.8 20.4 17.3 21.8C18.1 24.2 18.9 27.5 20.4 27.5C22.2 27.5 23 24.8 23.8 21.4C24.7 17.6 26.2 15 26.5 11.6C26.8 8.1 24.6 5.5 21.5 5.5C19.5 5.5 17.8 6.6 16 6.6C14.2 6.6 12.5 5.5 10.5 5.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 10.5V14.5M16 14.5L12.5 23M16 14.5L19.5 23"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Teeth Cleaning: tooth with sparkle/shine lines.
 */
export function TeethCleaningIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M10.5 6.5C7.6 6.5 5.6 8.9 5.9 12.1C6.2 15.2 7.5 17.6 8.4 21.2C9.1 24.3 9.9 27 11.6 27C13 27 13.8 23.9 14.5 21.6C15 20.2 15.5 19.7 16 19.7C16.5 19.7 17 20.2 17.5 21.6C18.2 23.9 19 27 20.4 27C22.1 27 22.9 24.3 23.6 21.2C24.5 17.6 25.8 15.2 26.1 12.1C26.4 8.9 24.4 6.5 21.5 6.5C19.6 6.5 17.9 7.5 16 7.5C14.1 7.5 12.4 6.5 10.5 6.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.5 4V7.5M22.75 5.75H26.25M9.5 11.5C10.5 10.2 12.2 10 13.5 10.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Dental Implants: crown + threaded titanium post.
 */
export function DentalImplantIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M11 6C8.5 6 7 8 7.4 10.8C7.7 12.9 9 14.5 10.2 15.5H21.8C23 14.5 24.3 12.9 24.6 10.8C25 8 23.5 6 21 6C19.2 6 17.8 6.9 16 6.9C14.2 6.9 12.8 6 11 6Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 15.5V25.5L16 28L19 25.5V15.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 19H19.5M12.5 22.5H19.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Braces & Orthodontics: aligned teeth with orthodontic archwire & brackets.
 */
export function BracesIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect
        x="4.5"
        y="9"
        width="7.2"
        height="13.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="12.4"
        y="8.5"
        width="7.2"
        height="14.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="20.3"
        y="9"
        width="7.2"
        height="13.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3.5 15.8H28.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <rect x="6.6" y="14.2" width="3" height="3.2" rx="0.6" fill="currentColor" />
      <rect x="14.5" y="14.2" width="3" height="3.2" rx="0.6" fill="currentColor" />
      <rect x="22.4" y="14.2" width="3" height="3.2" rx="0.6" fill="currentColor" />
    </svg>
  );
}

/**
 * Tooth Extraction: gentle dental forceps lifting a tooth.
 */
export function ToothExtractionIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M11.5 12.5C9.2 12.5 7.8 14.3 8.1 16.8C8.4 19.3 9.5 21.1 10.2 23.8C10.8 26.2 11.4 28 12.7 28C13.8 28 14.4 25.8 15 24.1C15.4 23 15.7 22.6 16 22.6C16.3 22.6 16.6 23 17 24.1C17.6 25.8 18.2 28 19.3 28C20.6 28 21.2 26.2 21.8 23.8C22.5 21.1 23.6 19.3 23.9 16.8C24.2 14.3 22.8 12.5 20.5 12.5C19 12.5 17.6 13.3 16 13.3C14.4 13.3 13 12.5 11.5 12.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 4V9.5M13.2 6.8L16 4L18.8 6.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Cosmetic Dentistry: bright tooth with dual aesthetic sparkles.
 */
export function CosmeticDentistryIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M10.5 6.5C7.6 6.5 5.6 8.9 5.9 12.1C6.2 15.2 7.5 17.6 8.4 21.2C9.1 24.3 9.9 27 11.6 27C13 27 13.8 23.9 14.5 21.6C15 20.2 15.5 19.7 16 19.7C16.5 19.7 17 20.2 17.5 21.6C18.2 23.9 19 27 20.4 27C22.1 27 22.9 24.3 23.6 21.2C24.5 17.6 25.8 15.2 26.1 12.1C26.4 8.9 24.4 6.5 21.5 6.5C19.6 6.5 17.9 7.5 16 7.5C14.1 7.5 12.4 6.5 10.5 6.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.5 4.5L25.2 6.3L27 7L25.2 7.7L24.5 9.5L23.8 7.7L22 7L23.8 6.3L24.5 4.5Z"
        fill="currentColor"
      />
      <path
        d="M12.5 13.5C13.7 14.8 14.9 15.3 16 15.3C17.1 15.3 18.3 14.8 19.5 13.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Dental Chair / Modern Technology Icon.
 */
export function DentalChairTechIcon({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M8 9.5L13 18.5H22.5C24.2 18.5 25.5 19.8 25.5 21.5V22.5H11.5L6.5 11C6.1 10 6.8 9 7.8 9.2L8 9.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 22.5V27M11.5 27H20.5M19 6.5H24.5L26 9.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="11.5" r="1.75" fill="currentColor" />
    </svg>
  );
}

/**
 * WhatsApp Official Brand Glyph (accessible icon).
 */
export function WhatsAppIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.76 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.75 16.12C17.51 16.8 16.37 17.41 15.82 17.5C15.31 17.58 14.66 17.61 13.95 17.39C13.52 17.25 12.96 17.07 12.25 16.76C9.26 15.47 7.31 12.45 7.16 12.25C7.01 12.05 5.95 10.64 5.95 9.18C5.95 7.72 6.72 7 7 6.7C7.27 6.4 7.6 6.32 7.8 6.32C8 6.32 8.2 6.32 8.37 6.33C8.55 6.34 8.8 6.26 9.04 6.84C9.29 7.44 9.89 8.9 9.96 9.05C10.04 9.2 10.09 9.38 9.99 9.58C9.89 9.78 9.84 9.9 9.69 10.08C9.54 10.25 9.37 10.47 9.24 10.6C9.09 10.75 8.93 10.91 9.11 11.21C9.28 11.51 9.89 12.5 10.79 13.3C11.95 14.33 12.92 14.65 13.22 14.8C13.52 14.95 13.69 14.93 13.87 14.72C14.05 14.52 14.62 13.84 14.82 13.54C15.02 13.24 15.22 13.29 15.49 13.39C15.77 13.49 17.24 14.22 17.54 14.37C17.84 14.52 18.04 14.6 18.12 14.72C18.19 14.85 18.19 15.44 17.75 16.12Z" />
    </svg>
  );
}

export function FacebookIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function YouTubeIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

export function getServiceIconBySlug(slug: string, title?: string) {
  const key = `${slug} ${title || ""}`.toLowerCase();
  if (key.includes("root")) return RootCanalIcon;
  if (key.includes("clean") || key.includes("hygiene") || key.includes("scal")) {
    return TeethCleaningIcon;
  }
  if (key.includes("implant")) return DentalImplantIcon;
  if (key.includes("brace") || key.includes("ortho")) return BracesIcon;
  if (key.includes("extract") || key.includes("remov")) return ToothExtractionIcon;
  if (key.includes("cosmetic") || key.includes("whiten") || key.includes("smile")) {
    return CosmeticDentistryIcon;
  }
  return ToothConsultationIcon;
}
