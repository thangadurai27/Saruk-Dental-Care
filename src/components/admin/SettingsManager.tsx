"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Clock,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Star,
} from "lucide-react";
import { updateClinicSettingsAction } from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminBanner,
  PrimaryButton,
} from "@/components/admin/ui";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "@/components/icons/DentalIcons";
import { OPENING_HOURS_LIST } from "@/config/clinic";
import { cn } from "@/lib/utils";
import type { ClinicSettings, ImageCropMetadata, OpeningHours } from "@/types/database";

type SettingsTab = "general" | "hours" | "media" | "social" | "content";

const TABS: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "general", label: "General", icon: Building2 },
  { id: "hours", label: "Opening Hours", icon: Clock },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "social", label: "Social Links", icon: Link2 },
  { id: "content", label: "Website Content", icon: FileText },
];

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: ClinicSettings;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("general");

  // General
  const [clinicName, setClinicName] = React.useState(initialSettings.clinic_name);
  const [phone, setPhone] = React.useState(initialSettings.phone);
  const [whatsappNumber, setWhatsappNumber] = React.useState(
    initialSettings.whatsapp_number
  );
  const [email, setEmail] = React.useState(initialSettings.email || "");
  const [address, setAddress] = React.useState(initialSettings.address);
  const [plusCode, setPlusCode] = React.useState(initialSettings.google_plus_code);

  // Opening Hours
  const [hours, setHours] = React.useState<OpeningHours>(initialSettings.opening_hours);
  const [previousHours, setPreviousHours] = React.useState<Partial<OpeningHours>>({});

  // Media
  const [logoUrl, setLogoUrl] = React.useState(initialSettings.logo_url || "");
  const [logoOriginalUrl, setLogoOriginalUrl] = React.useState(
    initialSettings.logo_original_url || ""
  );
  const [logoCrop, setLogoCrop] = React.useState<ImageCropMetadata | null>(
    initialSettings.logo_crop || null
  );
  const [heroImageUrl, setHeroImageUrl] = React.useState(
    initialSettings.hero_image_url || ""
  );
  const [heroOriginalUrl, setHeroOriginalUrl] = React.useState(
    initialSettings.hero_image_original_url || ""
  );
  const [heroCrop, setHeroCrop] = React.useState<ImageCropMetadata | null>(
    initialSettings.hero_image_crop || null
  );

  // Social Links (existing supported fields only)
  const [googleReviewUrl, setGoogleReviewUrl] = React.useState(
    initialSettings.google_review_url || initialSettings.social_links?.google_reviews || ""
  );
  const [socialLinks, setSocialLinks] = React.useState({
    google_maps: initialSettings.social_links?.google_maps || "",
    google_reviews: initialSettings.social_links?.google_reviews || "",
    instagram: initialSettings.social_links?.instagram || "",
    facebook: initialSettings.social_links?.facebook || "",
    youtube: initialSettings.social_links?.youtube || "",
  });

  // Website Content
  const [aboutIntro, setAboutIntro] = React.useState(initialSettings.about_intro);
  const [aboutMission, setAboutMission] = React.useState(initialSettings.about_mission);
  const [aboutVision, setAboutVision] = React.useState(initialSettings.about_vision);
  const [aboutValues, setAboutValues] = React.useState(initialSettings.about_values);
  const [aboutEnvironment, setAboutEnvironment] = React.useState(
    initialSettings.about_environment
  );
  const [carePhilosophy, setCarePhilosophy] = React.useState(
    initialSettings.care_philosophy
  );

  // Save & feedback
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  function toggleDayClosed(dayKey: keyof OpeningHours) {
    const current = hours[dayKey] || "";
    const isClosed = current.trim().toLowerCase() === "closed";
    if (isClosed) {
      setHours((prev) => ({
        ...prev,
        [dayKey]: previousHours[dayKey] || "9:30 AM – 8:30 PM",
      }));
    } else {
      setPreviousHours((prev) => ({ ...prev, [dayKey]: current }));
      setHours((prev) => ({ ...prev, [dayKey]: "Closed" }));
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFeedback(null);

    // Client-side validation matching server schema
    if (clinicName.trim().length < 2) {
      setActiveTab("general");
      setFeedback({ type: "error", message: "Clinic Name is required." });
      return;
    }
    if (phone.trim().length < 6) {
      setActiveTab("general");
      setFeedback({ type: "error", message: "Please enter a valid clinic phone number." });
      return;
    }
    if (whatsappNumber.trim().length < 6) {
      setActiveTab("general");
      setFeedback({ type: "error", message: "Please enter a valid WhatsApp number." });
      return;
    }
    if (address.trim().length < 10) {
      setActiveTab("general");
      setFeedback({ type: "error", message: "Please enter the full clinic address." });
      return;
    }

    const urlChecks: [string, string][] = [
      ["Google Maps URL", socialLinks.google_maps],
      ["Google Review URL", googleReviewUrl],
      ["Instagram URL", socialLinks.instagram],
      ["Facebook URL", socialLinks.facebook],
      ["YouTube URL", socialLinks.youtube],
    ];
    for (const [label, value] of urlChecks) {
      if (!isValidOptionalUrl(value)) {
        setActiveTab("social");
        setFeedback({
          type: "error",
          message: `${label} must start with https:// or http:// (or be left blank).`,
        });
        return;
      }
    }

    setBusy(true);
    const res = await updateClinicSettingsAction(initialSettings.id, {
      clinic_name: clinicName,
      phone,
      whatsapp_number: whatsappNumber,
      email,
      address,
      google_plus_code: plusCode,
      google_review_url: googleReviewUrl,
      opening_hours: hours,
      social_links: {
        ...socialLinks,
        google_reviews: googleReviewUrl,
      },
      about_intro: aboutIntro,
      about_mission: aboutMission,
      about_vision: aboutVision,
      about_values: aboutValues,
      about_environment: aboutEnvironment,
      care_philosophy: carePhilosophy,
      logo_url: logoUrl,
      logo_original_url: logoOriginalUrl,
      logo_crop: logoCrop,
      hero_image_url: heroImageUrl,
      hero_image_original_url: heroOriginalUrl,
      hero_image_crop: heroCrop,
    });
    setBusy(false);

    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error || "Could not update clinic settings.",
      });
      return;
    }

    setFeedback({
      type: res.warning ? "warning" : "success",
      message: res.warning || "Clinic settings saved successfully.",
    });
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} noValidate className="space-y-5">
      {/* Top Tabs + Save Settings Action Row */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-white rounded-xl border px-3 pt-2 pb-2  sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div
          role="tablist"
          aria-label="Clinic settings sections"
          className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer",
                  active
                    ? "bg-[#E8F7F5] text-[#075B6B] after:absolute after:bottom-[-8px] after:left-2 after:right-2 after:h-[2.5px] after:rounded-full after:bg-[#0D9488] sm:after:bottom-[-9px]"
                    : "text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442]"
                )}
              >
                <Icon
                  className={cn("h-4 w-4 shrink-0", active ? "text-[#0D9488]" : "text-[#94A3B8]")}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <PrimaryButton type="submit" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving…</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Settings</span>
            </>
          )}
        </PrimaryButton>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* TAB 1: GENERAL */}
      {activeTab === "general" && (
        <section
          role="tabpanel"
          aria-labelledby="tab-general"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="tab-general" className="text-[16px] font-medium text-[#193442]">
                Clinic Contact &amp; Address
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Displayed across the header, footer, contact page, and appointment form.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="set-name" className="block text-[13px] font-medium text-[#193442]">
                Clinic Name <span className="text-red-600">*</span>
              </label>
              <input
                id="set-name"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                placeholder="Saruk Dental Care" className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-phone" className="block text-[13px] font-medium text-[#193442]">
                Clinic Phone <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="set-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 85080 06117"
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-wa" className="block text-[13px] font-medium text-[#193442]">
                WhatsApp Number (digits) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <MessageCircle
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="set-wa"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="918508006117"
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-email" className="block text-[13px] font-medium text-[#193442]">
                Clinic Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="set-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clinic@example.com"
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-plus" className="block text-[13px] font-medium text-[#193442]">
                Google Plus Code
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="set-plus"
                  value={plusCode}
                  onChange={(e) => setPlusCode(e.target.value)}
                  placeholder="R2H9+69 Vadaputhur, Tamil Nadu"
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="set-address" className="block text-[13px] font-medium text-[#193442]">
                Full Address <span className="text-red-600">*</span>
              </label>
              <textarea
                id="set-address"
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, landmark, city, state, PIN code" className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: OPENING HOURS */}
      {activeTab === "hours" && (
        <section
          role="tabpanel"
          aria-labelledby="tab-hours"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="tab-hours" className="text-[16px] font-medium text-[#193442]">
                Clinic Opening Hours
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Edit daily timings (e.g., 9:30 AM – 8:30 PM) or mark a day as Closed.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {OPENING_HOURS_LIST.map((day) => {
              const isClosed = (hours[day.key] || "").trim().toLowerCase() === "closed";
              return (
                <div
                  key={day.key}
                  className="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <label
                    htmlFor={`hours-${day.key}`}
                    className="w-32 shrink-0 text-[14px] font-medium text-[#193442]"
                  >
                    {day.label}
                  </label>

                  <div className="flex flex-1 items-center gap-3 sm:max-w-md">
                    <input
                      id={`hours-${day.key}`}
                      disabled={isClosed}
                      value={hours[day.key]}
                      onChange={(e) =>
                        setHours((prev) => ({ ...prev, [day.key]: e.target.value }))
                      }
                      placeholder="9:30 AM – 8:30 PM"
                      className={ADMIN_INPUT_CLASS}
                    />

                    <button
                      type="button"
                      onClick={() => toggleDayClosed(day.key)}
                      className={cn(
                        "inline-flex h-10 w-24 shrink-0 items-center justify-center rounded-lg border text-[12px] font-semibold transition-colors cursor-pointer",
                        isClosed
                          ? "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#0D9488] hover:text-[#075B6B]"
                      )}
                    >
                      {isClosed ? "Closed" : "Open"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: MEDIA */}
      {activeTab === "media" && (
        <div
          role="tabpanel"
          aria-label="Clinic media settings"
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        >
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[16px] font-medium text-[#193442]">
                  Clinic Logo
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Upload the logo used in the website header (navbar).
                </p>
              </div>
            </div>

            <ImageUploadField
              label="Clinic Logo"
              value={logoUrl}
              originalValue={logoOriginalUrl}
              cropMetadata={logoCrop}
              onImageChange={({
                imageUrl: nextUrl,
                originalImageUrl: nextOrig,
                cropMetadata: nextCrop,
              }) => {
                setLogoUrl(nextUrl);
                setLogoOriginalUrl(nextOrig);
                setLogoCrop(nextCrop);
              }}
              folder="hero"
              defaultPreset="service"
            />
            <p className="mt-3 text-[12px] text-[#64748B]">
              Recommended: square or 4:3 PNG, JPG, or WebP (max 5 MB). Leave empty to use the default dental logo mark.
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[16px] font-medium text-[#193442]">
                  Homepage Hero Image
                </h2>
                <p className="text-[12px] text-[#64748B]">
                  Upload the main banner image for the website homepage (16:9).
                </p>
              </div>
            </div>

            <ImageUploadField
              label="Hero Banner Image"
              value={heroImageUrl}
              originalValue={heroOriginalUrl}
              cropMetadata={heroCrop}
              onImageChange={({
                imageUrl: nextUrl,
                originalImageUrl: nextOrig,
                cropMetadata: nextCrop,
              }) => {
                setHeroImageUrl(nextUrl);
                setHeroOriginalUrl(nextOrig);
                setHeroCrop(nextCrop);
              }}
              folder="hero"
              defaultPreset="hero"
              allowPresetSwitch={false}
            />
            <p className="mt-3 text-[12px] text-[#64748B]">
              Recommended: 1600×900 or 1920×1080 px (16:9). Formats: JPG, PNG, WebP (max 5 MB).
            </p>
          </section>
        </div>
      )}

      {/* TAB 4: SOCIAL LINKS */}
      {activeTab === "social" && (
        <section
          role="tabpanel"
          aria-labelledby="tab-social"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="tab-social" className="text-[16px] font-medium text-[#193442]">
                Clinic &amp; Social Links
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Optional public profile links displayed in the website footer and contact page.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="soc-maps" className="block text-[13px] font-medium text-[#193442]">
                Google Maps URL
              </label>
              <div className="relative">
                <Globe
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0D9488]"
                  aria-hidden="true"
                />
                <input
                  id="soc-maps"
                  type="url"
                  value={socialLinks.google_maps}
                  onChange={(e) =>
                    setSocialLinks((p) => ({ ...p, google_maps: e.target.value }))
                  }
                  placeholder="https://maps.google.com/..."
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="soc-reviews" className="block text-[13px] font-medium text-[#193442]">
                Google Review URL
              </label>
              <div className="relative">
                <Star
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500"
                  aria-hidden="true"
                />
                <input
                  id="soc-reviews"
                  type="url"
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="https://g.page/r/..."
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="soc-ig" className="block text-[13px] font-medium text-[#193442]">
                Instagram URL
              </label>
              <div className="relative">
                <InstagramIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pink-600"
                  aria-hidden="true"
                />
                <input
                  id="soc-ig"
                  type="url"
                  value={socialLinks.instagram}
                  onChange={(e) =>
                    setSocialLinks((p) => ({ ...p, instagram: e.target.value }))
                  }
                  placeholder="https://instagram.com/..."
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="soc-fb" className="block text-[13px] font-medium text-[#193442]">
                Facebook URL
              </label>
              <div className="relative">
                <FacebookIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600"
                  aria-hidden="true"
                />
                <input
                  id="soc-fb"
                  type="url"
                  value={socialLinks.facebook}
                  onChange={(e) =>
                    setSocialLinks((p) => ({ ...p, facebook: e.target.value }))
                  }
                  placeholder="https://facebook.com/..."
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2 md:max-w-[calc(50%-0.5rem)]">
              <label htmlFor="soc-yt" className="block text-[13px] font-medium text-[#193442]">
                YouTube URL
              </label>
              <div className="relative">
                <YouTubeIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-600"
                  aria-hidden="true"
                />
                <input
                  id="soc-yt"
                  type="url"
                  value={socialLinks.youtube}
                  onChange={(e) =>
                    setSocialLinks((p) => ({ ...p, youtube: e.target.value }))
                  }
                  placeholder="https://youtube.com/..."
                  className={`${ADMIN_INPUT_CLASS} pl-9`}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: WEBSITE CONTENT */}
      {activeTab === "content" && (
        <section
          role="tabpanel"
          aria-labelledby="tab-content"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#0D9488]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="tab-content" className="text-[16px] font-medium text-[#193442]">
                Website Content
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Manage the text content shown on the About page and key clinic sections.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="about-intro" className="block text-[13px] font-medium text-[#193442]">
                Clinic Introduction
              </label>
              <textarea
                id="about-intro"
                rows={3}
                value={aboutIntro}
                onChange={(e) => setAboutIntro(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="about-mission" className="block text-[13px] font-medium text-[#193442]">
                Mission
              </label>
              <textarea
                id="about-mission"
                rows={3}
                value={aboutMission}
                onChange={(e) => setAboutMission(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="about-vision" className="block text-[13px] font-medium text-[#193442]">
                Vision
              </label>
              <textarea
                id="about-vision"
                rows={3}
                value={aboutVision}
                onChange={(e) => setAboutVision(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="about-values" className="block text-[13px] font-medium text-[#193442]">
                Core Values
              </label>
              <textarea
                id="about-values"
                rows={3}
                value={aboutValues}
                onChange={(e) => setAboutValues(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="about-env" className="block text-[13px] font-medium text-[#193442]">
                Clinic Environment
              </label>
              <textarea
                id="about-env"
                rows={3}
                value={aboutEnvironment}
                onChange={(e) => setAboutEnvironment(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="care-phil" className="block text-[13px] font-medium text-[#193442]">
                Dental Care Philosophy
              </label>
              <textarea
                id="care-phil"
                rows={3}
                value={carePhilosophy}
                onChange={(e) => setCarePhilosophy(e.target.value)} className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>
        </section>
      )}
    </form>
  );
}
