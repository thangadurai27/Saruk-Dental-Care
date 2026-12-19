"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/data";
import { extractClinicMediaPath } from "@/lib/storage";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import { sanitizeMultilineText, sanitizeText, slugify } from "@/lib/utils";
import {
  appointmentUpdateSchema,
  blogSchema,
  bulkPatientReviewImportSchema,
  clinicSettingsSchema,
  doctorSchema,
  gallerySchema,
  patientReviewFeatureSchema,
  patientReviewModerationSchema,
  serviceSchema,
} from "@/lib/validations/schemas";
import type { PatientReview } from "@/types/database";

interface ActionResult<T = unknown> {
  success: boolean;
  error?: string;
  warning?: string;
  data?: T;
}

function isMissingColumnError(
  error: { code?: string; message?: string } | null | undefined,
  columns: string[]
): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  const isMissingColCode =
    error.code === "PGRST204" ||
    error.code === "42703" ||
    msg.includes("could not find the") ||
    msg.includes("column") && msg.includes("does not exist");
  if (!isMissingColCode) return false;
  return columns.some((c) => msg.includes(c.toLowerCase()));
}

async function requireAdmin() {
  const auth = await getAuthenticatedAdmin();
  if (!auth.isAdmin) {
    throw new Error(auth.error || "Unauthorized: Admin access required.");
  }
  return createClient();
}

async function removeStorageUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  urls: (string | null | undefined)[]
) {
  const paths = urls
    .map((u) => extractClinicMediaPath(u))
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    await supabase.storage.from("clinic-media").remove(paths);
  }
}

// ============================================================================
// APPOINTMENTS MANAGEMENT
// ============================================================================
export async function updateAppointmentAction(
  id: string,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const parsed = appointmentUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input." };
    }

    const updateData: Record<string, unknown> = {
      status: parsed.data.status,
      admin_notes: sanitizeMultilineText(parsed.data.admin_notes || ""),
    };
    if (parsed.data.preferred_date) updateData.preferred_date = parsed.data.preferred_date;
    if (parsed.data.preferred_time) {
      updateData.preferred_time = sanitizeText(parsed.data.preferred_time);
    }

    const { error } = await supabase.from("appointments").update(updateData).eq("id", id);
    if (error) return { success: false, error: error.message };

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/appointments");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function deleteAppointmentAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/appointments");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// DOCTORS MANAGEMENT
// ============================================================================
export async function saveDoctorAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const parsed = doctorSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid doctor data." };
    }

    const record = {
      name: sanitizeText(parsed.data.name),
      qualification: sanitizeText(parsed.data.qualification),
      specialization: sanitizeText(parsed.data.specialization),
      experience: sanitizeText(parsed.data.experience),
      description: sanitizeMultilineText(parsed.data.description),
      image_url: parsed.data.image_url?.trim() || "",
      original_image_url: parsed.data.original_image_url?.trim() || "",
      image_crop: parsed.data.image_crop ?? null,
      is_active: parsed.data.is_active,
      display_order: parsed.data.display_order,
    };

    const { error } = id
      ? await supabase.from("doctors").update(record).eq("id", id)
      : await supabase.from("doctors").insert(record);

    if (error) return { success: false, error: error.message };

    updateTag(CACHE_TAGS.doctors);
    revalidatePath("/");
    revalidatePath("/doctors");
    revalidatePath("/admin/doctors");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function reorderDoctorsAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return { success: false, error: "Invalid doctor order list." };
    }

    for (let index = 0; index < orderedIds.length; index++) {
      const { error } = await supabase
        .from("doctors")
        .update({ display_order: index + 1 })
        .eq("id", orderedIds[index]);

      if (error) {
        return { success: false, error: error.message };
      }
    }

    updateTag(CACHE_TAGS.doctors);
    revalidatePath("/");
    revalidatePath("/doctors");
    revalidatePath("/admin/doctors");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function deleteDoctorAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: existing } = await supabase
      .from("doctors")
      .select("image_url, original_image_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("doctors").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    if (existing) {
      await removeStorageUrls(supabase, [existing.image_url, existing.original_image_url]);
    }

    updateTag(CACHE_TAGS.doctors);
    revalidatePath("/");
    revalidatePath("/doctors");
    revalidatePath("/admin/doctors");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// SERVICES MANAGEMENT
// ============================================================================
function mapMigrationHint(message: string): string {
  if (
    message.includes("column") &&
    (message.includes("status") ||
      message.includes("category") ||
      message.includes("image_alt") ||
      message.includes("is_featured") ||
      message.includes("alt_text") ||
      message.includes("logo_url") ||
      message.includes("google_review_url"))
  ) {
    return `${message} — Please run supabase/migrations/004_centralized_services.sql in your Supabase SQL Editor to enable the new columns.`;
  }
  return message;
}

export async function saveServiceAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const raw = payload as Record<string, unknown>;
    const normalized = {
      ...raw,
      slug: raw?.slug ? slugify(String(raw.slug)) : slugify(String(raw?.title || "")),
    };

    const parsed = serviceSchema.safeParse(normalized);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid service data." };
    }

    const baseRecord = {
      title: sanitizeText(parsed.data.title),
      slug: parsed.data.slug,
      short_description: sanitizeText(parsed.data.short_description),
      description: sanitizeMultilineText(parsed.data.description),
      overview: sanitizeMultilineText(parsed.data.overview),
      benefits: parsed.data.benefits.map((b) => sanitizeText(b)).filter(Boolean),
      faqs: parsed.data.faqs.map((f) => ({
        question: sanitizeText(f.question),
        answer: sanitizeMultilineText(f.answer),
      })),
      image_url: parsed.data.image_url?.trim() || "",
      original_image_url: parsed.data.original_image_url?.trim() || "",
      image_crop: parsed.data.image_crop ?? null,
      is_published: parsed.data.is_published,
      display_order: parsed.data.display_order,
    };

    const fullRecord = {
      ...baseRecord,
      category: sanitizeText(parsed.data.category),
      image_alt: sanitizeText(
        parsed.data.image_alt || `${parsed.data.title} dental care illustration`
      ),
      status: parsed.data.status,
      is_featured: parsed.data.is_featured,
    };

    let { error } = id
      ? await supabase.from("services").update(fullRecord).eq("id", id)
      : await supabase.from("services").insert(fullRecord);

    let warning: string | undefined;
    if (isMissingColumnError(error, ["status", "category", "image_alt", "is_featured"])) {
      const fallbackRes = id
        ? await supabase.from("services").update(baseRecord).eq("id", id)
        : await supabase.from("services").insert(baseRecord);
      error = fallbackRes.error;
      if (!error) {
        warning =
          "Core service details saved. Run supabase/migrations/004_centralized_services.sql in your Supabase SQL Editor to also persist status, category, image alt text, and featured flags.";
      }
    }

    if (error) return { success: false, error: mapMigrationHint(error.message) };

    revalidatePath("/");
    updateTag(CACHE_TAGS.services);
    revalidatePath("/services");
    revalidatePath(`/services/${baseRecord.slug}`);
    revalidatePath("/appointment");
    revalidatePath("/admin/services");
    revalidatePath("/admin/dashboard");
    return { success: true, warning };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function updateServiceStatusAction(
  id: string,
  status: "pending" | "available" | "unavailable"
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    if (!["pending", "available", "unavailable"].includes(status)) {
      return { success: false, error: "Invalid service status." };
    }

    const { data, error } = await supabase
      .from("services")
      .update({ status })
      .eq("id", id)
      .select("slug")
      .maybeSingle();

    if (error) return { success: false, error: mapMigrationHint(error.message) };

    revalidatePath("/");
    updateTag(CACHE_TAGS.services);
    revalidatePath("/services");
    if (data?.slug) revalidatePath(`/services/${data.slug}`);
    revalidatePath("/appointment");
    revalidatePath("/admin/services");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function toggleServicePublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await supabase
      .from("services")
      .update({ is_published: isPublished })
      .eq("id", id)
      .select("slug")
      .maybeSingle();

    if (error) return { success: false, error: error.message };

    revalidatePath("/");
    updateTag(CACHE_TAGS.services);
    revalidatePath("/services");
    if (data?.slug) revalidatePath(`/services/${data.slug}`);
    revalidatePath("/appointment");
    revalidatePath("/admin/services");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: existing } = await supabase
      .from("services")
      .select("slug, image_url, original_image_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    if (existing) {
      await removeStorageUrls(supabase, [existing.image_url, existing.original_image_url]);
    }

    revalidatePath("/");
    updateTag(CACHE_TAGS.services);
    revalidatePath("/services");
    if (existing?.slug) revalidatePath(`/services/${existing.slug}`);
    revalidatePath("/appointment");
    revalidatePath("/admin/services");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function reorderServicesAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return { success: false, error: "Invalid service order list." };
    }

    for (let index = 0; index < orderedIds.length; index++) {
      const { error } = await supabase
        .from("services")
        .update({ display_order: index + 1 })
        .eq("id", orderedIds[index]);

      if (error) {
        return { success: false, error: error.message };
      }
    }

    revalidatePath("/");
    updateTag(CACHE_TAGS.services);
    revalidatePath("/services");
    revalidatePath("/appointment");
    revalidatePath("/admin/services");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// GALLERY MANAGEMENT
// ============================================================================
export async function saveGalleryItemAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const parsed = gallerySchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid gallery item." };
    }

    const baseRecord = {
      image_url: parsed.data.image_url.trim(),
      original_image_url: parsed.data.original_image_url?.trim() || "",
      image_crop: parsed.data.image_crop ?? null,
      caption: sanitizeText(parsed.data.caption),
      category: parsed.data.category,
      is_published: parsed.data.is_published,
      display_order: parsed.data.display_order,
    };

    const fullRecord = {
      ...baseRecord,
      alt_text: sanitizeText(parsed.data.alt_text || parsed.data.caption || ""),
    };

    let { error } = id
      ? await supabase.from("gallery").update(fullRecord).eq("id", id)
      : await supabase.from("gallery").insert(fullRecord);

    let warning: string | undefined;
    if (isMissingColumnError(error, ["alt_text"])) {
      const fallbackRes = id
        ? await supabase.from("gallery").update(baseRecord).eq("id", id)
        : await supabase.from("gallery").insert(baseRecord);
      error = fallbackRes.error;
      if (!error) {
        warning =
          "Gallery photo saved. Run supabase/migrations/004_centralized_services.sql to also persist custom alt text.";
      }
    }

    if (error) return { success: false, error: mapMigrationHint(error.message) };

    revalidatePath("/");
    updateTag(CACHE_TAGS.gallery);
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    revalidatePath("/admin/dashboard");
    return { success: true, warning };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function reorderGalleryItemsAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return { success: false, error: "Invalid gallery order list." };
    }

    for (let index = 0; index < orderedIds.length; index++) {
      const { error } = await supabase
        .from("gallery")
        .update({ display_order: index + 1 })
        .eq("id", orderedIds[index]);
      if (error) return { success: false, error: error.message };
    }

    revalidatePath("/");
    updateTag(CACHE_TAGS.gallery);
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Reorder failed." };
  }
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: existing } = await supabase
      .from("gallery")
      .select("image_url, original_image_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("gallery").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    if (existing) {
      await removeStorageUrls(supabase, [existing.image_url, existing.original_image_url]);
    }

    revalidatePath("/");
    updateTag(CACHE_TAGS.gallery);
    revalidatePath("/gallery");
    revalidatePath("/admin/gallery");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// BLOG MANAGEMENT
// ============================================================================
export async function saveBlogPostAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const raw = payload as Record<string, unknown>;
    const normalized = {
      ...raw,
      slug: raw?.slug ? slugify(String(raw.slug)) : slugify(String(raw?.title || "")),
    };

    const parsed = blogSchema.safeParse(normalized);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid blog post." };
    }

    let existingPublishedAt: string | null = null;
    if (id && parsed.data.is_published) {
      const { data: existingPost } = await supabase
        .from("blogs")
        .select("published_at")
        .eq("id", id)
        .maybeSingle();
      existingPublishedAt = existingPost?.published_at ?? null;
    }

    const record = {
      title: sanitizeText(parsed.data.title),
      slug: parsed.data.slug,
      excerpt: sanitizeText(parsed.data.excerpt),
      content: sanitizeMultilineText(parsed.data.content),
      category: sanitizeText(parsed.data.category),
      featured_image: parsed.data.featured_image?.trim() || "",
      original_image_url: parsed.data.original_image_url?.trim() || "",
      image_crop: parsed.data.image_crop ?? null,
      meta_title: sanitizeText(parsed.data.meta_title || ""),
      meta_description: sanitizeText(parsed.data.meta_description || ""),
      is_featured: parsed.data.is_featured,
      is_published: parsed.data.is_published,
      published_at: parsed.data.is_published
        ? existingPublishedAt || new Date().toISOString()
        : null,
    };

    const { error } = id
      ? await supabase.from("blogs").update(record).eq("id", id)
      : await supabase.from("blogs").insert(record);

    if (error) return { success: false, error: error.message };

    updateTag(CACHE_TAGS.blogs);
    revalidatePath("/blog");
    revalidatePath(`/blog/${record.slug}`);
    revalidatePath("/admin/blog");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function deleteBlogPostAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { data: existing } = await supabase
      .from("blogs")
      .select("featured_image, original_image_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("blogs").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    if (existing) {
      await removeStorageUrls(supabase, [
        existing.featured_image,
        existing.original_image_url,
      ]);
    }

    updateTag(CACHE_TAGS.blogs);
    revalidatePath("/blog");
    revalidatePath("/admin/blog");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// CLINIC SETTINGS MANAGEMENT
// ============================================================================
export async function updateClinicSettingsAction(
  id: string | null,
  payload: unknown
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const parsed = clinicSettingsSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid settings." };
    }

    const baseRecord = {
      clinic_name: sanitizeText(parsed.data.clinic_name),
      phone: sanitizeText(parsed.data.phone),
      whatsapp_number: sanitizeText(parsed.data.whatsapp_number),
      email: parsed.data.email ? sanitizeText(parsed.data.email) : "",
      address: sanitizeText(parsed.data.address),
      google_plus_code: sanitizeText(parsed.data.google_plus_code),
      opening_hours: parsed.data.opening_hours,
      social_links: parsed.data.social_links,
      about_intro: sanitizeMultilineText(parsed.data.about_intro),
      about_mission: sanitizeMultilineText(parsed.data.about_mission),
      about_vision: sanitizeMultilineText(parsed.data.about_vision),
      about_values: sanitizeMultilineText(parsed.data.about_values),
      about_environment: sanitizeMultilineText(parsed.data.about_environment),
      care_philosophy: sanitizeMultilineText(parsed.data.care_philosophy),
      hero_image_url: parsed.data.hero_image_url?.trim() || "",
      hero_image_original_url: parsed.data.hero_image_original_url?.trim() || "",
      hero_image_crop: parsed.data.hero_image_crop ?? null,
    };

    const fullRecord = {
      ...baseRecord,
      google_review_url: parsed.data.google_review_url?.trim() || "",
      logo_url: parsed.data.logo_url?.trim() || "",
      logo_original_url: parsed.data.logo_original_url?.trim() || "",
      logo_crop: parsed.data.logo_crop ?? null,
    };

    let targetId = id && id !== "default" ? id : null;
    if (!targetId) {
      const { data: existingSettings } = await supabase
        .from("clinic_settings")
        .select("id")
        .limit(1)
        .maybeSingle();
      targetId = existingSettings?.id ?? null;
    }

    let { error } = targetId
      ? await supabase.from("clinic_settings").update(fullRecord).eq("id", targetId)
      : await supabase.from("clinic_settings").insert(fullRecord);

    let warning: string | undefined;
    if (isMissingColumnError(error, ["logo_url", "logo_original_url", "logo_crop", "google_review_url"])) {
      const fallbackRes = targetId
        ? await supabase.from("clinic_settings").update(baseRecord).eq("id", targetId)
        : await supabase.from("clinic_settings").insert(baseRecord);
      error = fallbackRes.error;
      if (!error) {
        warning =
          "Clinic settings saved. Run supabase/migrations/004_centralized_services.sql to also persist logo upload and Google review URL fields.";
      }
    }

    if (error) return { success: false, error: mapMigrationHint(error.message) };

    updateTag(CACHE_TAGS.settings);
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/services");
    revalidatePath("/doctors");
    revalidatePath("/gallery");
    revalidatePath("/blog");
    revalidatePath("/contact");
    revalidatePath("/appointment");
    revalidatePath("/admin/settings");
    return { success: true, warning };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

// ============================================================================
// PATIENT REVIEWS MANAGEMENT
// ============================================================================
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function moderatePatientReviewAction(
  id: string,
  payload: unknown
): Promise<ActionResult> {
  try {
    if (!UUID_REGEX.test(id)) {
      return { success: false, error: "Invalid review ID." };
    }

    const supabase = await requireAdmin();
    const parsed = patientReviewModerationSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid review status.",
      };
    }

    const nextStatus = parsed.data.status;
    // Automatically unfeature if moved out of 'approved'
    const updatePayload: { status: "pending" | "approved" | "rejected"; is_featured?: boolean } =
      nextStatus === "approved"
        ? { status: "approved" }
        : { status: nextStatus, is_featured: false };

    const { error } = await supabase
      .from("patient_reviews")
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      if (error.code === "PGRST205" || error.code === "42P01") {
        return {
          success: false,
          error:
            "Patient reviews table not found. Please run supabase/migrations/005_patient_reviews.sql in your Supabase SQL Editor.",
        };
      }
      return { success: false, error: error.message };
    }

    updateTag(CACHE_TAGS.reviews);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    revalidatePath("/api/reviews");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function bulkImportPatientReviewsAction(
  payload: unknown
): Promise<ActionResult<PatientReview[]>> {
  try {
    const supabase = await requireAdmin();
    const parsed = bulkPatientReviewImportSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Please check all review fields and try again.",
      };
    }

    const sanitizedItems = parsed.data.reviews.map((item) => ({
      display_name: sanitizeText(item.display_name),
      rating: item.rating,
      review_text: sanitizeMultilineText(item.review_text),
      review_date: item.review_date,
      source: item.source,
    }));

    for (const item of sanitizedItems) {
      if (item.display_name.length < 2) {
        return {
          success: false,
          error: "Each patient display name must be at least 2 characters.",
        };
      }
      if (item.review_text.length < 10) {
        return {
          success: false,
          error: "Each review message must be at least 10 characters.",
        };
      }
    }

    // Check for duplicates within the submitted batch
    const batchKeys = new Set<string>();
    for (const item of sanitizedItems) {
      const key = `${item.display_name.toLowerCase()}::${item.review_text.toLowerCase()}`;
      if (batchKeys.has(key)) {
        return {
          success: false,
          error: `Duplicate review found in your entry for "${item.display_name}". Each review must be unique.`,
        };
      }
      batchKeys.add(key);
    }

    // Check for duplicates already stored in public.patient_reviews
    const { data: existingRows, error: existingErr } = await supabase
      .from("patient_reviews")
      .select("display_name, review_text");

    if (existingErr) {
      if (existingErr.code === "PGRST205" || existingErr.code === "42P01") {
        return {
          success: false,
          error:
            "Patient reviews table not found. Please run supabase/migrations/005_patient_reviews.sql in your Supabase SQL Editor.",
        };
      }
      return { success: false, error: existingErr.message };
    }

    const existingKeys = new Set(
      (existingRows || []).map(
        (r) =>
          `${String(r.display_name).trim().toLowerCase()}::${String(
            r.review_text
          )
            .trim()
            .toLowerCase()}`
      )
    );

    for (const item of sanitizedItems) {
      const key = `${item.display_name.toLowerCase()}::${item.review_text.toLowerCase()}`;
      if (existingKeys.has(key)) {
        return {
          success: false,
          error: `A review from "${item.display_name}" with the same message already exists in Supabase.`,
        };
      }
    }

    const rowsWithSource = sanitizedItems.map((item) => ({
      display_name: item.display_name,
      rating: item.rating,
      review_text: item.review_text,
      consent_to_publish: true,
      status: "pending" as const,
      source: item.source,
      is_featured: false,
      is_demo: false,
      created_at: new Date(`${item.review_date}T12:00:00.000Z`).toISOString(),
    }));

    let warning: string | undefined;
    let { data: inserted, error: insertError } = await supabase
      .from("patient_reviews")
      .insert(rowsWithSource)
      .select(
        "id, display_name, rating, review_text, consent_to_publish, status, source, is_featured, is_demo, created_at, updated_at"
      );

    if (insertError && isMissingColumnError(insertError, ["source"])) {
      const rowsWithoutSource = rowsWithSource.map((row) => ({
        display_name: row.display_name,
        rating: row.rating,
        review_text: row.review_text,
        consent_to_publish: row.consent_to_publish,
        status: row.status,
        is_featured: row.is_featured,
        is_demo: row.is_demo,
        created_at: row.created_at,
      }));
      const fallback = await supabase
        .from("patient_reviews")
        .insert(rowsWithoutSource)
        .select(
          "id, display_name, rating, review_text, consent_to_publish, status, is_featured, is_demo, created_at, updated_at"
        );
      inserted = (fallback.data || []).map((row) => ({
        ...row,
        source: "patient_submitted" as const,
      }));
      insertError = fallback.error;
      if (!insertError) {
        warning =
          "Reviews saved as pending. Run supabase/migrations/008_patient_reviews_source.sql in Supabase SQL Editor to also persist the review source field.";
      }
    }

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    updateTag(CACHE_TAGS.reviews);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    revalidatePath("/api/reviews");

    return {
      success: true,
      warning,
      data: (inserted || []) as PatientReview[],
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Bulk import failed.",
    };
  }
}

export async function toggleFeaturePatientReviewAction(
  id: string,
  payload: unknown
): Promise<ActionResult> {
  try {
    if (!UUID_REGEX.test(id)) {
      return { success: false, error: "Invalid review ID." };
    }

    const supabase = await requireAdmin();
    const parsed = patientReviewFeatureSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, error: "Invalid featured toggle value." };
    }

    const wantFeatured = parsed.data.is_featured;

    if (wantFeatured) {
      const { data: review, error: fetchError } = await supabase
        .from("patient_reviews")
        .select("id, status, rating, consent_to_publish, is_featured, is_demo")
        .eq("id", id)
        .maybeSingle();

      if (fetchError || !review) {
        return { success: false, error: fetchError?.message || "Review not found." };
      }
      if (review.is_demo) {
        return {
          success: false,
          error: "Demo reviews are for internal testing only and cannot be featured on the homepage.",
        };
      }
      if (review.status !== "approved") {
        return {
          success: false,
          error: "Only approved reviews can be featured on the homepage.",
        };
      }
      if (!review.consent_to_publish) {
        return {
          success: false,
          error: "Cannot feature a review without explicit patient consent to publish.",
        };
      }

      if (!review.is_featured) {
        const { count } = await supabase
          .from("patient_reviews")
          .select("id", { count: "exact", head: true })
          .eq("is_featured", true)
          .eq("is_demo", false);

        if ((count ?? 0) >= 5) {
          return {
            success: false,
            error:
              "Maximum of 5 featured reviews reached. Please unfeature an existing review first.",
          };
        }
      }
    }

    const { error } = await supabase
      .from("patient_reviews")
      .update({ is_featured: wantFeatured })
      .eq("id", id);

    if (error) {
      if (error.code === "P0001") {
        return {
          success: false,
          error:
            "Maximum of 5 featured reviews reached. Please unfeature an existing review first.",
        };
      }
      if (error.code === "23514") {
        return {
          success: false,
          error:
            "Database constraint blocked featuring this review. Please run supabase/migrations/007_patient_reviews_allow_all_approved_featured.sql in your Supabase SQL Editor.",
        };
      }
      return { success: false, error: error.message };
    }

    updateTag(CACHE_TAGS.reviews);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    revalidatePath("/api/reviews");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function deletePatientReviewAction(id: string): Promise<ActionResult> {
  try {
    if (!UUID_REGEX.test(id)) {
      return { success: false, error: "Invalid review ID." };
    }

    const supabase = await requireAdmin();
    const { error } = await supabase.from("patient_reviews").delete().eq("id", id);
    if (error) return { success: false, error: error.message };

    updateTag(CACHE_TAGS.reviews);
    revalidatePath("/");
    revalidatePath("/admin/reviews");
    revalidatePath("/api/reviews");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}
