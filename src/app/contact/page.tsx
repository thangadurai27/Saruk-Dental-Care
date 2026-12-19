import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { WhatsAppIcon } from "@/components/icons/DentalIcons";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { VERIFIED_CLINIC_INFO, getWhatsAppUrl } from "@/config/clinic";
import { getClinicSettings } from "@/lib/data";

import { LazyMapEmbed } from "@/components/maps/LazyMapEmbed";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dental Clinic Location in Kinathukadavu | Contact Us",
  description:
    "Visit Saruk Dental Care in Kinathukadavu, Tamil Nadu 642109 (near Pollachi). Call +91 85080 06117, chat on WhatsApp, or get Google Maps directions.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Dental Clinic Location in Kinathukadavu | Saruk Dental Care",
    description:
      "Address, phone (+91 85080 06117), WhatsApp, opening hours, and Google Maps directions for Saruk Dental Care in Kinathukadavu.",
    url: "/contact",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dental Clinic Location in Kinathukadavu | Saruk Dental Care",
    description:
      "Contact Saruk Dental Care in Kinathukadavu near Pollachi. Call +91 85080 06117.",
  },
};

export default async function ContactPage() {
  const settings = await getClinicSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;
  const whatsappUrl = getWhatsAppUrl(
    VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
    settings.whatsapp_number
  );

  return (
    <PublicShell settings={settings} showFooter>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      {/* SECTION 1 – HERO */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-11 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                GET IN TOUCH
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[48px]">
                Visit or Contact {settings.clinic_name}
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                We&apos;re here to help! Reach out to us for appointments, enquiries or
                any dental care related queries.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/contact/contact-hero.webp"
                  alt="Dental tooth model and mirror in a sunlit clinical setting"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* SECTION 2 – CONTACT INFORMATION AND ENQUIRY FORM */}
      <Section variant="white">
        <Container>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* LEFT COLUMN – THREE CONTACT CARDS */}
            <div className="space-y-5 lg:col-span-5">
              {/* Card 1: Clinic Address */}
              <article className="space-y-4 rounded-2xl border border-[#DCEAE8] bg-white p-6 shadow-2xs">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                    <MapPin className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-[20px] font-bold text-[#123247]">
                      Clinic Address
                    </h2>
                    <p className="text-[15px] leading-[1.6] text-[#526575]">
                      {settings.clinic_name}, {settings.address}
                    </p>
                  </div>
                </div>

                <a
                  href={
                    settings.social_links?.google_maps ||
                    VERIFIED_CLINIC_INFO.googleMapsDirectUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#008F8F] bg-white px-4 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#EAF7F5]"
                >
                  <Navigation className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                  <span>Get Directions on Google Maps</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>

              {/* Card 2: Phone & WhatsApp */}
              <article className="space-y-4 rounded-2xl border border-[#DCEAE8] bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF7F5] text-[#008F8F]">
                    <Phone className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-serif text-[20px] font-bold text-[#123247]">
                      Phone &amp; WhatsApp
                    </h2>
                    <p className="text-[15px] font-semibold text-[#07566A]">
                      {settings.phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={phoneHref}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#166534]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </article>

              {/* Card 3: Opening Hours */}
              <article className="space-y-4 rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/65 p-6 shadow-2xs">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#008F8F] shadow-2xs">
                    <Clock className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-[20px] font-bold text-[#123247]">
                    Opening Hours
                  </h2>
                </div>

                <dl className="divide-y divide-[#DCEAE8] text-[15px]">
                  <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                    <dt className="font-semibold text-[#123247]">Monday–Saturday</dt>
                    <dd className="font-medium text-[#526575] whitespace-nowrap">
                      {settings.opening_hours.monday}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                    <dt className="font-semibold text-[#123247]">Sunday</dt>
                    <dd className="font-medium text-[#526575] whitespace-nowrap">
                      {settings.opening_hours.sunday}
                    </dd>
                  </div>
                </dl>
              </article>
            </div>

            {/* RIGHT COLUMN – ENQUIRY FORM */}
            <div className="lg:col-span-7">
              <ContactForm phone={settings.phone} />
            </div>
          </div>
        </Container>
      </Section>

      {/* SECTION 4 – LOCATION AND GOOGLE MAPS */}
      <Section variant="white" className="pt-0">
        <Container>
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/65 shadow-2xs lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-4 p-6 sm:p-8 lg:col-span-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#008F8F] shadow-2xs">
                <MapPin className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <h2 className="font-serif text-[28px] font-bold leading-tight text-[#123247] lg:text-[30px]">
                Our Location
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#526575]">
                {settings.address}
              </p>
              <p className="text-[13px] font-semibold text-[#008F8F]">
                Google Plus Code: {settings.google_plus_code}
              </p>
              <div className="pt-1">
                <a
                  href={
                    settings.social_links?.google_maps ||
                    VERIFIED_CLINIC_INFO.googleMapsDirectUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#008F8F] bg-white px-4 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#008F8F] hover:text-white"
                >
                  <span>View on Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="min-h-[300px] border-t border-[#DCEAE8] bg-[#EAF7F5] sm:min-h-[340px] lg:col-span-8 lg:border-l lg:border-t-0">
              <LazyMapEmbed
                title="Google Maps location for Saruk Dental Care, Kinathukadavu"
                src={VERIFIED_CLINIC_INFO.googleMapsEmbedUrl}
                className="h-full min-h-[300px] w-full sm:min-h-[340px]"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* SECTION 5 – FINAL APPOINTMENT CTA */}
      <Section variant="white" className="pt-0">
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-[#07566A] p-6 text-white sm:p-8 md:flex-row md:items-center lg:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#07566A] sm:h-24 sm:w-24">
                <Image
                  src="/images/contact/contact-cta.webp"
                  alt="3D glossy white tooth illustration"
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-serif text-[26px] font-bold leading-tight tracking-tight text-white lg:text-[32px]">
                  Your Smile, Our Priority
                </h2>
                <p className="max-w-xl text-[15px] leading-[1.6] text-white/90 sm:text-base">
                  Experience gentle, professional dental care at {settings.clinic_name}.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/appointment"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#EAF7F5] sm:text-[15px]"
              >
                <CalendarCheck className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                <span>Book Appointment</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </PublicShell>
  );
}
