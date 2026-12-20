import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { ClinicJsonLd } from "@/components/home/ClinicJsonLd";
import { FeaturedReviewsSection } from "@/components/home/FeaturedReviewsSection";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import {
  HomeDoctorsStream,
  HomeGalleryStream,
  HomeServicesStream,
  SectionSkeleton,
} from "@/components/home/HomeDynamicSections";
import {
  DentalChairTechIcon,
  WhatsAppIcon,
} from "@/components/icons/DentalIcons";
import {
  Container,
  Section,
  SectionHeader,
} from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { LazyMapEmbed } from "@/components/maps/LazyMapEmbed";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { VERIFIED_CLINIC_INFO, getWhatsAppUrl } from "@/config/clinic";
import { getClinicSettings, getFeaturedPatientReviews } from "@/lib/data";
import { getLiveGoogleReviews } from "@/lib/google-reviews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: "Saruk Dental Care | Best Dental Clinic in Kinathukadavu",
  },
  description:
    "Looking for trusted dental care in Kinathukadavu? Visit Saruk Dental Care for quality dental treatments, experienced care, and comfortable services for the whole family. Open 7 days a week.",
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Saruk Dental Care",
    title: "Saruk Dental Care | Best Dental Clinic in Kinathukadavu",
    description:
      "Looking for trusted dental care in Kinathukadavu? Visit Saruk Dental Care for quality dental treatments, experienced care, and comfortable services for the whole family. Open 7 days a week.",
    url: "/",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Saruk Dental Care – Best Dental Clinic in Kinathukadavu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saruk Dental Care | Best Dental Clinic in Kinathukadavu",
    description:
      "Looking for trusted dental care in Kinathukadavu? Visit Saruk Dental Care for quality dental treatments and comfortable care. Open 7 days a week.",
    images: ["/og-image.png"],
  },
};

const HOME_FAQS = [
  {
    question: "What is Saruk Dental Care?",
    answer:
      "Saruk Dental Care is a patient-focused dental clinic in Kinathukadavu, Tamil Nadu, offering dental consultations and routine oral healthcare with transparent communication and strict hygiene standards.",
  },
  {
    question: "Where is Saruk Dental Care located?",
    answer:
      "Saruk Dental Care is located on Kinathukadavu - Kattampatti Rd, above City Union Bank, near Kumaran Supermarket, Kinathukadavu, Tamil Nadu 642109.",
  },
  {
    question: "Is Saruk Dental Care near Pollachi?",
    answer:
      "Yes. Our clinic is located in Kinathukadavu and is easily accessible for patients looking for a dental clinic or dentist near Pollachi.",
  },
  {
    question: "How can I book a dental appointment?",
    answer:
      "You can request an appointment online through our Book Appointment page, call +91 85080 06117, or message us directly on WhatsApp.",
  },
  {
    question: "What are the clinic opening hours?",
    answer:
      "We are open Monday to Saturday from 9:30 AM to 8:30 PM, and on Sunday from 9:30 AM to 5:30 PM.",
  },
  {
    question: "What dental treatments are available?",
    answer:
      "Available treatments are listed on our Services page and include general dental consultations, teeth cleaning, teeth filling, root canal treatment, dental implants, braces and orthodontics, and tooth extraction.",
  },
] as const;

export default async function HomePage() {
  const [settings, featuredReviews, googleData] = await Promise.all([
    getClinicSettings(),
    getFeaturedPatientReviews(),
    getLiveGoogleReviews(),
  ]);

  const whatsappUrl = getWhatsAppUrl(undefined, settings.whatsapp_number);
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "") || "+918508006117"}`;
  const reviewsUrl = VERIFIED_CLINIC_INFO.googleMapsListingUrl;

  return (
    <PublicShell settings={settings}>
      <ClinicJsonLd settings={settings} />

      {/* 1. HERO SECTION (Balanced Two-Column, Mobile-First) */}
      <Section variant="tint" className="border-t-0 py-6 sm:py-10 lg:py-12 xl:py-14">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            {/* Left Column (50%) */}
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[13px] font-bold uppercase tracking-wider text-[#008F8F]">
                Dental Clinic in Kinathukadavu · Near Pollachi
              </p>

              <h1 className="font-serif text-[clamp(1.85rem,3.4vw,3.15rem)] font-bold leading-[1.12] tracking-tight text-[#123247]">
                Saruk Dental Care – Dental Clinic in Kinathukadavu
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Serving families across Kinathukadavu and nearby Pollachi with
                gentle, transparent dental care at{" "}
                <strong className="font-semibold text-[#123247]">
                  {settings.clinic_name}
                </strong>
                . Open 7 days a week on Kinathukadavu - Kattampatti Rd, above City Union Bank.
              </p>

              {/* Three Trust Highlights */}
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1 text-[14px] font-semibold text-[#123247]">
                <li className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#008F8F] shrink-0" aria-hidden="true" />
                  <span>Expert Care</span>
                </li>
                <li className="inline-flex items-center gap-2">
                  <DentalChairTechIcon className="h-5 w-5 text-[#008F8F] shrink-0" />
                  <span>Modern Technology</span>
                </li>
                <li className="inline-flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-[#008F8F] shrink-0" aria-hidden="true" />
                  <span>Patient-Focused Approach</span>
                </li>
              </ul>

              {/* CTAs */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/appointment"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:w-auto"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={phoneHref}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#07566A]/25 bg-white px-5 text-[15px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#F3FAF9] sm:w-auto"
                >
                  <Phone className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-5 text-[15px] font-semibold text-[#123247] transition-colors hover:border-[#008F8F] hover:text-[#07566A] sm:w-auto"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#15803D]" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[13px] font-medium text-[#526575]">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                <strong className="text-[#123247]">{settings.google_rating} / 5</strong>
                <span>across {settings.google_review_count} Google Reviews</span>
                <span aria-hidden="true">·</span>
                <a
                  href={reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#008F8F] hover:underline"
                >
                  View on Google Maps
                </a>
              </div>
            </div>

            {/* Right Column (50%) */}
            <div className="w-full lg:col-span-6">
              <div className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white">
                <Image
                  src={settings.hero_image_url || "/images/hero/hero-dental-patient.webp"}
                  alt={`${settings.clinic_name} — Dental care in Kinathukadavu`}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. SERVICES SECTION */}
      <Section variant="white">
        <Container>
          <SectionHeader
            eyebrow="Our Dental Services"
            title="Comprehensive Care for Every Smile"
            description="Only treatments approved by the clinic are shown as confirmed offerings. You can enquire online about any category below."
            action={
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
              >
                <span>Explore All Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <Suspense fallback={<SectionSkeleton />}>
            <HomeServicesStream />
          </Suspense>
        </Container>
      </Section>

      {/* 3. WHY CHOOSE US (4-Column Grid) */}
      <Section variant="tint">
        <Container>
          <SectionHeader
            eyebrow="Why Choose Us"
            title={`Why Choose ${settings.clinic_name}?`}
            description="Consistent clinical standards focused on comfort, safety, and honest dental communication."
            action={
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
              >
                <span>About Our Clinic</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: HeartHandshake,
                title: "Patient-Focused Care",
                description:
                  "Every visit starts with listening carefully to your concerns and prioritizing your comfort.",
              },
              {
                icon: DentalChairTechIcon,
                title: "Modern Technology",
                description:
                  "Equipped clinical spaces designed to support accurate assessments and comfortable dental visits.",
              },
              {
                icon: ShieldCheck,
                title: "Clean and Safe Environment",
                description:
                  "Committed to strict sterilization, instrument hygiene, and clean treatment spaces.",
              },
              {
                icon: Sparkles,
                title: "Personalized Guidance",
                description:
                  "Clear explanations of your oral health findings and options before any treatment step.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex h-full flex-col rounded-xl border border-[#DCEAE8] bg-white p-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] text-[#008F8F]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[18px] font-semibold leading-[1.35] text-[#123247]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#526575]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 4. DOCTOR SECTION */}
      <Section variant="white">
        <Container>
          <SectionHeader
            eyebrow="Meet the Doctor"
            title="Clinical Team & Care Philosophy"
            action={
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
              >
                <span>View Doctors Page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <Suspense fallback={<SectionSkeleton />}>
            <HomeDoctorsStream phone={settings.phone} />
          </Suspense>
        </Container>
      </Section>

      {/* 5. FEATURED PATIENT REVIEWS */}
      <FeaturedReviewsSection reviews={featuredReviews} />

      {/* 6. CLINIC GALLERY PREVIEW */}
      <Section variant="white">
        <Container>
          <SectionHeader
            eyebrow="Clinic Gallery"
            title="Inside Saruk Dental Care"
            description="View our treatment spaces, consultation area, and reception lounge in Kinathukadavu."
            action={
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
              >
                <span>View Full Gallery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <Suspense fallback={<SectionSkeleton />}>
            <HomeGalleryStream />
          </Suspense>
        </Container>
      </Section>

      {/* 7. GOOGLE REVIEWS (Official Places API when configured, free fallback links always) */}
      <GoogleReviewsSection
        settings={settings}
        googleData={googleData}
        variant="tint"
      />

      {/* 8. LOCAL SEO LOCATION & FAQS */}
      <Section id="location-faq" variant="white">
        <Container>
          <FaqJsonLd items={[...HOME_FAQS]} />
          <SectionHeader
            eyebrow="Clinic Location & FAQs"
            title="Saruk Dental Care – Dental Clinic in Kinathukadavu, Near Pollachi, Tamil Nadu"
            description="Conveniently located in Kinathukadavu for patients in town and surrounding areas including Pollachi."
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Location & Map Card */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white lg:col-span-5">
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#008F8F]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-[16px] font-semibold text-[#123247]">
                      {settings.clinic_name}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-[#526575]">
                      {settings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F7F5] text-[#008F8F]">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5 text-[14px] text-[#526575]">
                    <p>
                      <strong className="text-[#123247]">Mon–Sat:</strong>{" "}
                      {settings.opening_hours.monday}
                    </p>
                    <p>
                      <strong className="text-[#123247]">Sunday:</strong>{" "}
                      {settings.opening_hours.sunday}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={VERIFIED_CLINIC_INFO.googleMapsDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#07566A]/25 bg-white px-4 text-[13.5px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-[#F3FAF9]"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#008F8F] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#07566A]"
                  >
                    <span>Contact &amp; Map</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/blog"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#DCEAE8] bg-[#F3FAF9] px-4 text-[13.5px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F]"
                  >
                    <span>Oral Health Blog</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="h-56 w-full border-t border-[#DCEAE8] bg-[#EAF7F5]">
                <LazyMapEmbed
                  src={VERIFIED_CLINIC_INFO.googleMapsEmbedUrl}
                  title="Google Maps location for Saruk Dental Care in Kinathukadavu"
                  className="h-full w-full"
                />
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div className="space-y-3 lg:col-span-7">
              <h3 className="font-serif text-[20px] font-bold text-[#123247]">
                Frequently Asked Questions
              </h3>
              <div className="space-y-3">
                {HOME_FAQS.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border border-[#DCEAE8] bg-white px-5 py-4 transition-colors open:border-[#008F8F]/40"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-[#123247]">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#008F8F] transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#526575]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </PublicShell>
  );
}
