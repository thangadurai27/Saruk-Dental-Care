import type { ClinicSettings, OpeningHours } from "@/types/database";

export const VERIFIED_OPENING_HOURS: OpeningHours = {
  monday: "9:30 AM – 8:30 PM",
  tuesday: "9:30 AM – 8:30 PM",
  wednesday: "9:30 AM – 8:30 PM",
  thursday: "9:30 AM – 8:30 PM",
  friday: "9:30 AM – 8:30 PM",
  saturday: "9:30 AM – 8:30 PM",
  sunday: "9:30 AM – 5:30 PM",
};

export const VERIFIED_CLINIC_INFO = {
  clinicName: "Saruk Dental Care",
  category: "Dental Clinic",
  googleRating: 4.9,
  googleReviewCount: 18,
  phoneDisplay: "+91 85080 06117",
  phoneHref: "tel:+918508006117",
  whatsappNumber: "918508006117",
  whatsappBaseUrl: "https://wa.me/918508006117",
  whatsappDefaultMessage:
    "Hello Saruk Dental Care, I would like to enquire about an appointment.",
  address:
    "Kinathukadavu - Kattampatti Rd, above City Union Bank, near Kumaran Supermarket, Kinathukadavu, Tamil Nadu 642109, India",
  shortAddress: "Kinathukadavu, Tamil Nadu 642109",
  googlePlusCode: "R2H9+69 Vadaputhur, Tamil Nadu",
  googlePlaceId: "ChIJU2VSXwBPqDsRd-53mpJe-UE",
  googleMapsEmbedUrl:
    "https://www.google.com/maps?q=Saruk+Dental+Care+Kinathukadavu+Kattampatti+Rd+Vadaputhur+Tamil+Nadu+642109&output=embed",
  googleMapsDirectUrl:
    "https://www.google.com/maps/search/?api=1&query=R2H9%2B69+Vadaputhur+Tamil+Nadu",
  googleMapsListingUrl:
    "https://www.google.com/maps/place/?q=place_id:ChIJU2VSXwBPqDsRd-53mpJe-UE",
  googleWriteReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJU2VSXwBPqDsRd-53mpJe-UE",
  hours: VERIFIED_OPENING_HOURS,
} as const;

export function getWhatsAppUrl(
  message: string = VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
  whatsappNumber: string = VERIFIED_CLINIC_INFO.whatsappNumber
): string {
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "") || VERIFIED_CLINIC_INFO.whatsappNumber;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  id: "default",
  clinic_name: VERIFIED_CLINIC_INFO.clinicName,
  phone: VERIFIED_CLINIC_INFO.phoneDisplay,
  whatsapp_number: VERIFIED_CLINIC_INFO.whatsappNumber,
  email: "",
  address: VERIFIED_CLINIC_INFO.address,
  google_plus_code: VERIFIED_CLINIC_INFO.googlePlusCode,
  google_rating: VERIFIED_CLINIC_INFO.googleRating,
  google_review_count: VERIFIED_CLINIC_INFO.googleReviewCount,
  opening_hours: VERIFIED_OPENING_HOURS,
  social_links: {
    google_maps: VERIFIED_CLINIC_INFO.googleMapsDirectUrl,
    instagram: "",
    facebook: "",
    youtube: "",
  },
  about_intro:
    "Saruk Dental Care is a neighbourhood dental clinic in Kinathukadavu, Tamil Nadu, focused on clear communication, gentle clinical care, and respectful patient experiences.",
  about_mission:
    "To provide attentive, ethical, and comfortable dental care with transparent explanations so every patient feels informed and at ease.",
  about_vision:
    "To serve Kinathukadavu and surrounding communities as a trusted dental clinic grounded in clinical hygiene, honesty, and patient comfort.",
  about_values:
    "Patient-first care, clear communication before treatment, strict clinical hygiene, and honest recommendations.",
  about_environment:
    "Conveniently located above City Union Bank, near Kumaran Supermarket on Kinathukadavu - Kattampatti Rd, designed to feel calm and welcoming.",
  care_philosophy:
    "We listen carefully to your concerns, explain oral health findings in plain language, and discuss treatment options clearly before any step is taken.",
  hero_image_url: "",
  hero_image_original_url: "",
  hero_image_crop: null,
  updated_at: new Date().toISOString(),
};

export const DEFAULT_SERVICE_FALLBACK_IMAGE = "/images/services/general-consultation.webp";

export const SERVICE_CATEGORY_OPTIONS = [
  "General Dentistry",
  "Preventive Care",
  "Endodontics",
  "Restorative Care",
  "Orthodontics",
  "Oral Surgery",
  "Cosmetic Care",
  "Pediatric Dentistry",
  "Gum Care",
] as const;

export const SERVICE_STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "pending", label: "Pending Confirmation" },
  { value: "unavailable", label: "Unavailable" },
] as const;

export const PREFERRED_TIME_SLOTS = [
  "09:30 AM – 11:00 AM",
  "11:00 AM – 01:00 PM",
  "02:00 PM – 04:00 PM",
  "04:00 PM – 06:00 PM",
  "06:00 PM – 08:30 PM",
] as const;

export const OPENING_HOURS_LIST: { key: keyof OpeningHours; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];
