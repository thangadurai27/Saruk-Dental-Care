import { DEFAULT_SERVICE_FALLBACK_IMAGE } from "@/config/clinic";
import type { Service, ServiceStatus } from "@/types/database";

const VALID_STATUSES = new Set<ServiceStatus>(["available", "pending", "unavailable"]);

export function inferServiceCategory(slug: string): string {
  const s = slug.toLowerCase();
  if (s.includes("consultation")) return "General Dentistry";
  if (s.includes("root")) return "Endodontics";
  if (s.includes("clean") || s.includes("scal") || s.includes("hygiene")) {
    return "Preventive Care";
  }
  if (s.includes("implant")) return "Restorative Care";
  if (s.includes("brace") || s.includes("ortho")) return "Orthodontics";
  if (s.includes("extract") || s.includes("remov")) return "Oral Surgery";
  if (s.includes("cosmetic") || s.includes("smile") || s.includes("whiten")) {
    return "Cosmetic Care";
  }
  return "General Dentistry";
}

export function normalizeService(row: Record<string, unknown>): Service {
  const slug = String(row.slug || "");
  const title = String(row.title || "Dental Service");
  const rawStatus = typeof row.status === "string" ? row.status.toLowerCase() : "";

  // Always read status directly from the Supabase database.
  // Never automatically mark any service as 'available' without clinic approval.
  const status: ServiceStatus = VALID_STATUSES.has(rawStatus as ServiceStatus)
    ? (rawStatus as ServiceStatus)
    : "pending";

  const imageUrl =
    typeof row.image_url === "string" && row.image_url.trim().length > 0
      ? row.image_url.trim()
      : DEFAULT_SERVICE_FALLBACK_IMAGE;

  const imageAlt =
    typeof row.image_alt === "string" && row.image_alt.trim().length > 0
      ? row.image_alt.trim()
      : `${title} dental care illustration`;

  const category =
    typeof row.category === "string" && row.category.trim().length > 0
      ? row.category.trim()
      : inferServiceCategory(slug);

  const isFeatured =
    typeof row.is_featured === "boolean" ? row.is_featured : false;

  return {
    id: String(row.id || slug),
    title,
    slug,
    short_description: String(row.short_description || ""),
    description: String(row.description || ""),
    overview: String(row.overview || ""),
    category,
    benefits: Array.isArray(row.benefits) ? row.benefits.map(String) : [],
    faqs: Array.isArray(row.faqs)
      ? (row.faqs as { question?: unknown; answer?: unknown }[])
          .filter((f) => f && f.question && f.answer)
          .map((f) => ({
            question: String(f.question),
            answer: String(f.answer),
          }))
      : [],
    image_url: imageUrl,
    image_alt: imageAlt,
    original_image_url:
      typeof row.original_image_url === "string" ? row.original_image_url : "",
    image_crop: (row.image_crop as Service["image_crop"]) ?? null,
    status,
    is_published: Boolean(row.is_published),
    is_featured: isFeatured,
    display_order: typeof row.display_order === "number" ? row.display_order : 0,
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.created_at || new Date().toISOString()),
  };
}

export function getServiceStatusMeta(status: ServiceStatus): {
  label: string;
  variant: "success" | "warning" | "outline";
  ctaLabel: string;
} {
  switch (status) {
    case "available":
      return {
        label: "Available",
        variant: "success",
        ctaLabel: "Book Consultation",
      };
    case "unavailable":
      return {
        label: "Unavailable",
        variant: "outline",
        ctaLabel: "View Details",
      };
    case "pending":
    default:
      return {
        label: "Pending Confirmation",
        variant: "warning",
        ctaLabel: "Enquire About Availability",
      };
  }
}

export function hasExtendedServiceColumns(rows: unknown[]): boolean {
  if (!Array.isArray(rows) || rows.length === 0) return true;
  const sample = rows[0] as Record<string, unknown>;
  return (
    "status" in sample &&
    "category" in sample &&
    "image_alt" in sample &&
    "is_featured" in sample
  );
}
