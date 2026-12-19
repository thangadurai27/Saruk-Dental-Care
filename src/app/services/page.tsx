import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Info } from "lucide-react";
import { DentalLogoIcon, WhatsAppIcon } from "@/components/icons/DentalIcons";
import { Container, Section, SectionHeader } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { FeaturedServiceCard } from "@/components/services/FeaturedServiceCard";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { VERIFIED_CLINIC_INFO, getWhatsAppUrl } from "@/config/clinic";
import { getClinicSettings, getPublishedServices } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dental Treatments in Kinathukadavu | Services",
  description:
    "Explore dental treatments in Kinathukadavu near Pollachi at Saruk Dental Care — root canal treatment, teeth cleaning, fillings, extractions, bridges, and consultations.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Dental Treatments in Kinathukadavu | Saruk Dental Care",
    description:
      "Explore confirmed dental services at Saruk Dental Care in Kinathukadavu, serving patients from Kinathukadavu and nearby Pollachi.",
    url: "/services",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dental Treatments in Kinathukadavu | Saruk Dental Care",
    description:
      "Dental consultations, root canal treatment, teeth cleaning, and restorative care in Kinathukadavu.",
  },
};

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getClinicSettings(),
    getPublishedServices(),
  ]);

  const whatsappUrl = getWhatsAppUrl(
    VERIFIED_CLINIC_INFO.whatsappDefaultMessage,
    settings.whatsapp_number
  );

  // One single source of truth from Supabase — no hardcoded service arrays or image maps.
  const availableServices = services.filter((s) => s.status === "available");
  const featuredAvailable =
    availableServices.find((s) => s.is_featured) ?? availableServices[0] ?? null;
  const otherAvailable = featuredAvailable
    ? availableServices.filter((s) => s.id !== featuredAvailable.id)
    : [];
  const enquiryServices = services.filter((s) => s.status !== "available");

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
      />
      {/* HERO */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-11 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                OUR DENTAL SERVICES
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[48px]">
                Dental Services &amp; Treatment Enquiries
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Explore our dental care categories and find the right guidance for your
                oral health. Contact our clinic to enquire about treatment availability.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
                >
                  <CalendarCheck className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                  <span>Book Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:border-[#008F8F] hover:bg-white/80 sm:text-[15px]"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#008F8F]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/services/services-hero.webp"
                  alt="Dental tooth and protective shield inside a bright dental clinic"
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

      {/* CONSULTATION BANNER + AVAILABLE SERVICES */}
      <Section variant="white">
        <Container className="space-y-12 md:space-y-14">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#F2DFB4] bg-[#FFFDF5] p-5 sm:flex-row sm:items-center sm:px-6 sm:py-5">
            <div className="flex items-start gap-3.5 sm:items-center">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Info className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h2 className="font-serif text-[18px] font-bold text-[#123247] sm:text-[20px]">
                  Book Your Consultation
                </h2>
                <p className="text-[15px] leading-[1.55] text-[#526575]">
                  Speak with our clinic team about your dental concerns. We will guide you
                  on consultation and treatment availability.
                </p>
              </div>
            </div>

            <Link
              href="/contact"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A] sm:text-[15px]"
            >
              <span>Send an Inquiry</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-6">
            <SectionHeader
              title="Available Dental Services"
              description={`Only services verified and approved by ${settings.clinic_name} are displayed as available.`}
            />

            {featuredAvailable ? (
              <div className="space-y-6">
                <FeaturedServiceCard service={featuredAvailable} priority />
                {otherAvailable.length > 0 && (
                  <ServiceGrid services={otherAvailable} />
                )}
              </div>
            ) : (
              <ServiceGrid
                services={[]}
                emptyMessage="No treatments are currently marked as Available. Please contact the clinic to confirm availability."
              />
            )}
          </div>
        </Container>
      </Section>

      {/* OTHER PUBLISHED DENTAL CARE CATEGORIES (PENDING / UNAVAILABLE) */}
      {enquiryServices.length > 0 && (
        <Section variant="tint">
          <Container>
            <SectionHeader
              title="Explore Dental Care Categories"
              description="Learn about different dental treatment categories and contact our clinic to confirm availability."
            />

            <ServiceGrid services={enquiryServices} />
          </Container>
        </Section>
      )}

      {/* FINAL CTA */}
      <section className="bg-[#07566A] py-12 text-white md:py-14">
        <Container>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-[#5EEAD4] sm:flex">
                <DentalLogoIcon className="h-7 w-7" aria-hidden="true" />
              </span>
              <div className="max-w-2xl space-y-2">
                <h2 className="font-serif text-[28px] font-bold leading-[1.2] tracking-tight text-white lg:text-[32px]">
                  Need Help with Dental Care?
                </h2>
                <p className="text-[15px] leading-[1.6] text-white/90 sm:text-base">
                  Our team is ready to assist you. Contact {settings.clinic_name} to
                  enquire about appointments and treatment availability.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#EAF7F5] sm:text-[15px]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#008F8F]" />
                <span>Chat on WhatsApp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Container>
      </section>
    </PublicShell>
  );
}
