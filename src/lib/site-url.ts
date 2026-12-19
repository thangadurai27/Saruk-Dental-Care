const PRODUCTION_FALLBACK_URL = "https://saruk-dental-care.vercel.app";

/**
 * Resolves the canonical public site URL without trailing slash.
 * Uses NEXT_PUBLIC_SITE_URL when set to a non-localhost URL,
 * falls back to VERCEL_PROJECT_PRODUCTION_URL on Vercel, and defaults
 * to https://saruk-dental-care.vercel.app.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && !configured.includes("localhost") && !configured.includes("127.0.0.1")) {
    return configured.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return PRODUCTION_FALLBACK_URL;
}
