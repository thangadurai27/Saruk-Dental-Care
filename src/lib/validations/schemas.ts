import { z } from "zod";

const phoneRegex = /^(\+?\d{1,4}[\s-]?)?(\d[\s-]?){8,13}$/;

function getClinicTodayIsoDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const appointmentRequestSchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid 10-digit mobile or phone number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  preferred_date: z
    .string()
    .trim()
    .refine((val) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
      const parsed = new Date(`${val}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime())) return false;
      return val >= getClinicTodayIsoDate();
    }, "Please select today or a future date."),
  preferred_time: z
    .string()
    .trim()
    .min(2, "Please select a preferred time window.")
    .max(60),
  service_id: z.string().uuid().optional().or(z.literal("")).nullable(),
  service_interest: z.string().trim().max(120).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .max(800, "Additional message must be 800 characters or fewer.")
    .optional()
    .or(z.literal("")),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().or(z.literal("")),
});

export type AppointmentRequestInput = z.infer<typeof appointmentRequestSchema>;

export const contactEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please enter a short message (at least 5 characters).")
    .max(1000, "Message must be 1000 characters or fewer."),
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactEnquiryInput = z.infer<typeof contactEnquirySchema>;

export const appointmentUpdateSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferred_time: z.string().trim().min(2).max(60).optional(),
  admin_notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const imageCropMetadataSchema = z
  .object({
    preset: z.enum(["doctor", "gallery", "hero", "service", "blog"]),
    crop: z.object({
      x: z.number().finite(),
      y: z.number().finite(),
    }),
    zoom: z.number().finite().min(1).max(5),
    rotation: z.number().finite().min(-360).max(360),
    aspect: z.number().finite().positive(),
    croppedAreaPixels: z
      .object({
        x: z.number().finite(),
        y: z.number().finite(),
        width: z.number().finite().nonnegative(),
        height: z.number().finite().nonnegative(),
      })
      .optional(),
  })
  .nullable()
  .optional();

export const doctorSchema = z.object({
  name: z.string().trim().min(2, "Doctor name is required.").max(120),
  qualification: z.string().trim().max(160).default(""),
  specialization: z.string().trim().max(160).default(""),
  experience: z.string().trim().max(80).default(""),
  description: z.string().trim().max(1500).default(""),
  image_url: z.string().trim().max(500).optional().or(z.literal("")),
  original_image_url: z.string().trim().max(500).optional().or(z.literal("")),
  image_crop: imageCropMetadataSchema,
  is_active: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Service title is required.").max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  short_description: z.string().trim().max(300).default(""),
  description: z.string().trim().max(4000).default(""),
  overview: z.string().trim().max(1000).default(""),
  category: z.string().trim().min(2).max(80).default("General Dentistry"),
  benefits: z.array(z.string().trim().min(1).max(200)).default([]),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(2).max(300),
        answer: z.string().trim().min(2).max(1000),
      })
    )
    .default([]),
  image_url: z.string().trim().max(500).optional().or(z.literal("")),
  image_alt: z.string().trim().max(240).optional().or(z.literal("")),
  original_image_url: z.string().trim().max(500).optional().or(z.literal("")),
  image_crop: imageCropMetadataSchema,
  status: z.enum(["pending", "available", "unavailable"]).default("pending"),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const gallerySchema = z.object({
  image_url: z.string().trim().min(1, "Image URL is required.").max(500),
  original_image_url: z.string().trim().max(500).optional().or(z.literal("")),
  image_crop: imageCropMetadataSchema,
  caption: z.string().trim().max(240).default(""),
  alt_text: z.string().trim().max(240).optional().or(z.literal("")),
  category: z.enum(["Clinic", "Equipment", "Interior", "Treatments"]).default("Clinic"),
  is_published: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Article title is required.").max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  excerpt: z.string().trim().max(400).default(""),
  content: z.string().trim().min(20, "Article content must be at least 20 characters."),
  category: z.string().trim().min(2).max(80).default("Oral Hygiene"),
  featured_image: z.string().trim().max(500).optional().or(z.literal("")),
  original_image_url: z.string().trim().max(500).optional().or(z.literal("")),
  image_crop: imageCropMetadataSchema,
  meta_title: z.string().trim().max(120).optional().or(z.literal("")),
  meta_description: z.string().trim().max(200).optional().or(z.literal("")),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
});

export const clinicSettingsSchema = z.object({
  clinic_name: z.string().trim().min(2).max(140),
  phone: z.string().trim().min(6).max(40),
  whatsapp_number: z.string().trim().min(6).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().min(10).max(500),
  google_plus_code: z.string().trim().max(100),
  google_review_url: z.string().trim().max(400).optional().or(z.literal("")),
  opening_hours: z.object({
    monday: z.string().trim().min(2).max(80),
    tuesday: z.string().trim().min(2).max(80),
    wednesday: z.string().trim().min(2).max(80),
    thursday: z.string().trim().min(2).max(80),
    friday: z.string().trim().min(2).max(80),
    saturday: z.string().trim().min(2).max(80),
    sunday: z.string().trim().min(2).max(80),
  }),
  social_links: z.object({
    google_maps: z.string().trim().max(400).optional().or(z.literal("")),
    google_reviews: z.string().trim().max(400).optional().or(z.literal("")),
    instagram: z.string().trim().max(400).optional().or(z.literal("")),
    facebook: z.string().trim().max(400).optional().or(z.literal("")),
    youtube: z.string().trim().max(400).optional().or(z.literal("")),
  }),
  about_intro: z.string().trim().max(1200),
  about_mission: z.string().trim().max(800),
  about_vision: z.string().trim().max(800),
  about_values: z.string().trim().max(800),
  about_environment: z.string().trim().max(800),
  care_philosophy: z.string().trim().max(800),
  logo_url: z.string().trim().max(500).optional().or(z.literal("")),
  logo_original_url: z.string().trim().max(500).optional().or(z.literal("")),
  logo_crop: imageCropMetadataSchema,
  hero_image_url: z.string().trim().max(500).optional().or(z.literal("")),
  hero_image_original_url: z.string().trim().max(500).optional().or(z.literal("")),
  hero_image_crop: imageCropMetadataSchema,
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1).max(600),
  language: z.enum(["en", "ta"]).default("en"),
});

export const patientReviewSubmissionSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, "Please enter your display name (at least 2 characters).")
    .max(80, "Display name must be 80 characters or fewer."),
  rating: z
    .coerce.number()
    .int("Please select a whole star rating from 1 to 5.")
    .min(1, "Please select a star rating between 1 and 5.")
    .max(5, "Please select a star rating between 1 and 5."),
  review_text: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your experience.")
    .max(1000, "Review message must be 1000 characters or fewer."),
  consent_to_publish: z.literal(true, {
    message:
      "Please confirm this is your genuine experience and grant permission to display your feedback.",
  }),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().or(z.literal("")),
});

export type PatientReviewSubmissionInput = z.infer<
  typeof patientReviewSubmissionSchema
>;

export const patientReviewModerationSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

export const patientReviewFeatureSchema = z.object({
  is_featured: z.boolean(),
});

export const patientReviewSourceSchema = z.enum([
  "patient_submitted",
  "clinic_provided",
]);

export const bulkPatientReviewItemSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, "Patient display name must be at least 2 characters.")
    .max(80, "Patient display name must be 80 characters or fewer."),
  rating: z.coerce
    .number()
    .int("Rating must be a whole number from 1 to 5.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  review_text: z
    .string()
    .trim()
    .min(10, "Review message must be at least 10 characters.")
    .max(1000, "Review message must be 1000 characters or fewer."),
  review_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid review date (YYYY-MM-DD).")
    .refine((val) => {
      const parsed = new Date(`${val}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime())) return false;
      const todayEnd = new Date();
      todayEnd.setUTCHours(23, 59, 59, 999);
      return parsed.getTime() <= todayEnd.getTime();
    }, "Review date cannot be in the future."),
  consent_to_publish: z.literal(true, {
    error: "Patient consent confirmation is required.",
  }),
  source: patientReviewSourceSchema,
});

export const bulkPatientReviewImportSchema = z.object({
  reviews: z
    .array(bulkPatientReviewItemSchema)
    .min(1, "Please add at least 1 genuine review.")
    .max(50, "You can import up to 50 reviews at a time."),
});
