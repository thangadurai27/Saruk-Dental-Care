import { unstable_cache } from "next/cache";
import { cache } from "react";
import { DEFAULT_CLINIC_SETTINGS } from "@/config/clinic";
import { normalizeService } from "@/lib/services";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  createPublicClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/public";
import type {
  BlogPost,
  ClinicSettings,
  Doctor,
  GalleryItem,
  PublicPatientReview,
  Service,
} from "@/types/database";

const CLINIC_SETTINGS_COLUMNS =
  "id, clinic_name, phone, whatsapp_number, email, address, google_plus_code, google_rating, google_review_count, opening_hours, social_links, about_intro, about_mission, about_vision, about_values, about_environment, care_philosophy, hero_image_url, hero_image_original_url, hero_image_crop, logo_url, logo_original_url, logo_crop, google_review_url, updated_at";

const SERVICE_COLUMNS =
  "id, title, slug, short_description, overview, description, category, benefits, faqs, image_url, image_alt, original_image_url, image_crop, status, is_published, is_featured, display_order, created_at, updated_at";

const DOCTOR_COLUMNS =
  "id, name, qualification, specialization, experience, description, image_url, original_image_url, image_crop, display_order, is_active, created_at, updated_at";

const GALLERY_COLUMNS =
  "id, image_url, original_image_url, image_crop, caption, alt_text, category, display_order, is_published, created_at, updated_at";

const BLOG_LIST_COLUMNS =
  "id, title, slug, excerpt, category, featured_image, original_image_url, image_crop, meta_title, meta_description, is_featured, is_published, published_at, created_at, updated_at";

const BLOG_DETAIL_COLUMNS = `${BLOG_LIST_COLUMNS}, content`;

const PUBLIC_PATIENT_REVIEW_COLUMNS =
  "id, display_name, rating, review_text, is_demo, created_at";

export const CACHE_TAGS = {
  settings: "clinic_settings",
  services: "services",
  doctors: "doctors",
  gallery: "gallery",
  blogs: "blogs",
  reviews: "patient_reviews",
} as const;

const fetchClinicSettingsCached = unstable_cache(
  async (): Promise<ClinicSettings> => {
    if (!isSupabasePublicConfigured()) return DEFAULT_CLINIC_SETTINGS;

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("clinic_settings")
        .select(CLINIC_SETTINGS_COLUMNS)
        .limit(1)
        .maybeSingle();

      if (error || !data) return DEFAULT_CLINIC_SETTINGS;

      return {
        ...DEFAULT_CLINIC_SETTINGS,
        ...data,
        opening_hours: {
          ...DEFAULT_CLINIC_SETTINGS.opening_hours,
          ...(data.opening_hours ?? {}),
        },
        social_links: {
          ...DEFAULT_CLINIC_SETTINGS.social_links,
          ...(data.social_links ?? {}),
        },
      } as ClinicSettings;
    } catch {
      return DEFAULT_CLINIC_SETTINGS;
    }
  },
  ["public-clinic-settings"],
  { revalidate: 60, tags: [CACHE_TAGS.settings] }
);

const fetchPublishedServicesCached = unstable_cache(
  async (): Promise<Service[]> => {
    if (!isSupabasePublicConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("services")
        .select(SERVICE_COLUMNS)
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error || !data) return [];
      return data.map((row) => normalizeService(row as Record<string, unknown>));
    } catch {
      return [];
    }
  },
  ["public-services"],
  { revalidate: 60, tags: [CACHE_TAGS.services] }
);

const fetchPublishedServiceBySlugCached = unstable_cache(
  async (slug: string): Promise<Service | null> => {
    if (!isSupabasePublicConfigured()) return null;

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("services")
        .select(SERVICE_COLUMNS)
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error || !data) return null;
      return normalizeService(data as Record<string, unknown>);
    } catch {
      return null;
    }
  },
  ["public-service-by-slug"],
  { revalidate: 60, tags: [CACHE_TAGS.services] }
);

const fetchActiveDoctorsCached = unstable_cache(
  async (): Promise<Doctor[]> => {
    if (!isSupabasePublicConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("doctors")
        .select(DOCTOR_COLUMNS)
        .eq("is_active", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error || !data) return [];
      return data as Doctor[];
    } catch {
      return [];
    }
  },
  ["public-doctors"],
  { revalidate: 60, tags: [CACHE_TAGS.doctors] }
);

const fetchPublishedGalleryCached = unstable_cache(
  async (): Promise<GalleryItem[]> => {
    if (!isSupabasePublicConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("gallery")
        .select(GALLERY_COLUMNS)
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data as GalleryItem[];
    } catch {
      return [];
    }
  },
  ["public-gallery"],
  { revalidate: 60, tags: [CACHE_TAGS.gallery] }
);

const fetchPublishedBlogsCached = unstable_cache(
  async (): Promise<BlogPost[]> => {
    if (!isSupabasePublicConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("blogs")
        .select(BLOG_LIST_COLUMNS)
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false });

      if (error || !data) return [];
      return data.map((row) => ({ ...row, content: "" })) as BlogPost[];
    } catch {
      return [];
    }
  },
  ["public-blogs"],
  { revalidate: 60, tags: [CACHE_TAGS.blogs] }
);

const fetchPublishedBlogBySlugCached = unstable_cache(
  async (slug: string): Promise<BlogPost | null> => {
    if (!isSupabasePublicConfigured()) return null;

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("blogs")
        .select(BLOG_DETAIL_COLUMNS)
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error || !data) return null;
      return data as BlogPost;
    } catch {
      return null;
    }
  },
  ["public-blog-by-slug"],
  { revalidate: 60, tags: [CACHE_TAGS.blogs] }
);

const fetchFeaturedPatientReviewsCached = unstable_cache(
  async (): Promise<PublicPatientReview[]> => {
    if (!isSupabasePublicConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data: genuine, error } = await supabase
        .from("patient_reviews")
        .select(PUBLIC_PATIENT_REVIEW_COLUMNS)
        .eq("status", "approved")
        .eq("is_featured", true)
        .eq("is_demo", false)
        .eq("consent_to_publish", true)
        .order("created_at", { ascending: false })
        .limit(5);

      if (!error && genuine && genuine.length > 0) {
        return genuine as PublicPatientReview[];
      }

      // Fallback to approved demo reviews for demonstration when no genuine featured reviews exist
      const { data: publicDemo } = await supabase
        .from("patient_reviews")
        .select(PUBLIC_PATIENT_REVIEW_COLUMNS)
        .eq("status", "approved")
        .eq("is_demo", true)
        .order("display_name", { ascending: true })
        .limit(5);

      if (publicDemo && publicDemo.length > 0) {
        return publicDemo as PublicPatientReview[];
      }

      // Server-side fallback if RLS policy 009 has not been applied yet
      const serviceClient = createServiceRoleClient();
      if (serviceClient) {
        const { data: serverDemo } = await serviceClient
          .from("patient_reviews")
          .select(PUBLIC_PATIENT_REVIEW_COLUMNS)
          .eq("status", "approved")
          .eq("is_demo", true)
          .order("display_name", { ascending: true })
          .limit(5);

        if (serverDemo && serverDemo.length > 0) {
          return serverDemo as PublicPatientReview[];
        }
      }

      return [];
    } catch {
      return [];
    }
  },
  ["public-featured-patient-reviews"],
  { revalidate: 60, tags: [CACHE_TAGS.reviews] }
);

export const getClinicSettings = cache(fetchClinicSettingsCached);
export const getPublishedServices = cache(fetchPublishedServicesCached);
export const getPublishedServiceBySlug = cache(fetchPublishedServiceBySlugCached);
export const getActiveDoctors = cache(fetchActiveDoctorsCached);
export const getPublishedGallery = cache(fetchPublishedGalleryCached);
export const getPublishedBlogs = cache(fetchPublishedBlogsCached);
export const getPublishedBlogBySlug = cache(fetchPublishedBlogBySlugCached);
export const getFeaturedPatientReviews = cache(fetchFeaturedPatientReviewsCached);
