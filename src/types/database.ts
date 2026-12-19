export type UserRole = "admin" | "staff" | "patient";

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type GalleryCategory = "Clinic" | "Equipment" | "Interior" | "Treatments";

export type ServiceStatus = "pending" | "available" | "unavailable";

export type ImageTypePreset = "doctor" | "gallery" | "hero" | "service" | "blog";

export interface ImageCropMetadata {
  preset: ImageTypePreset;
  crop: { x: number; y: number };
  zoom: number;
  rotation: number;
  aspect: number;
  croppedAreaPixels?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface OpeningHours {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface SocialLinks {
  google_maps?: string;
  google_reviews?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
}

export interface ClinicSettings {
  id: string;
  clinic_name: string;
  phone: string;
  whatsapp_number: string;
  email: string | null;
  address: string;
  google_plus_code: string;
  google_rating: number;
  google_review_count: number;
  google_review_url?: string | null;
  opening_hours: OpeningHours;
  social_links: SocialLinks;
  about_intro: string;
  about_mission: string;
  about_vision: string;
  about_values: string;
  about_environment: string;
  care_philosophy: string;
  logo_url?: string | null;
  logo_original_url?: string | null;
  logo_crop?: ImageCropMetadata | null;
  hero_image_url?: string | null;
  hero_image_original_url?: string | null;
  hero_image_crop?: ImageCropMetadata | null;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  experience: string;
  description: string;
  image_url: string | null;
  original_image_url?: string | null;
  image_crop?: ImageCropMetadata | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  overview: string;
  category: string;
  benefits: string[];
  faqs: ServiceFAQ[];
  image_url: string | null;
  image_alt: string;
  original_image_url?: string | null;
  image_crop?: ImageCropMetadata | null;
  status: ServiceStatus;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_name: string;
  phone: string;
  email: string | null;
  preferred_date: string;
  preferred_time: string;
  service_id: string | null;
  service_interest: string | null;
  message: string | null;
  status: AppointmentStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  image_url: string;
  original_image_url?: string | null;
  image_crop?: ImageCropMetadata | null;
  caption: string;
  alt_text?: string;
  category: GalleryCategory;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  featured_image: string | null;
  original_image_url?: string | null;
  image_crop?: ImageCropMetadata | null;
  meta_title: string | null;
  meta_description: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string | null;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

export type PatientReviewStatus = "pending" | "approved" | "rejected";

export type PatientReviewSource = "patient_submitted" | "clinic_provided" | "demo";

export interface PatientReview {
  id: string;
  display_name: string;
  rating: number;
  review_text: string;
  consent_to_publish: boolean;
  status: PatientReviewStatus;
  source?: PatientReviewSource;
  is_featured: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type PublicPatientReview = Pick<
  PatientReview,
  "id" | "display_name" | "rating" | "review_text" | "created_at"
> & {
  is_demo?: boolean;
};
